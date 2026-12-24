import React, { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);
export const Media: React.FC<{ src: string; className?: string }> = ({ src, className }) =>
    isVideo(src) ? <video src={src} muted playsInline preload="metadata" className={className} /> : <img src={src} alt="" className={className} />;

export const MediaUpload: React.FC<{ label: string; kind: 'image' | 'video'; value: string; onChange: (v: string) => void; required?: boolean; hint?: string }> = ({ label, kind, value, onChange, required, hint }) => {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [over, setOver] = useState(false);
    const [error, setError] = useState('');

    const send = async (file?: File) => {
        if (!file) return;
        setError('');
        if (!file.type.startsWith(`${kind}/`)) { setError(kind === 'video' ? 'Escolha um vídeo MP4 ou WebM.' : 'Escolha uma imagem JPG, PNG ou WebP.'); return; }
        if (file.size > 60 * 1024 * 1024) { setError('O arquivo passa de 60 MB. Exporte uma versão menor.'); return; }
        setBusy(true);
        const body = new FormData();
        body.append('file', file);
        // o cookie XSRF acompanha a sessão; a meta tag fica velha depois do login
        const token = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');
        try {
            const res = await fetch('/admin/site/upload', { method: 'POST', headers: { 'X-XSRF-TOKEN': token, Accept: 'application/json' }, body });
            const json = await res.json();
            if (!res.ok) throw new Error(json.message);
            onChange(json.path);
        } catch (e) {
            setError((e as Error).message || 'O arquivo não foi enviado. Tente de novo.');
        } finally { setBusy(false); }
    };

    return (
        <div>
            <span className="mb-1.5 block font-semibold">{label}{required && <span className="ui-neg"> *</span>}</span>
            <input ref={input} type="file" className="hidden" accept={kind === 'video' ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp'} onChange={(e) => { send(e.target.files?.[0]); e.target.value = ''; }} />
            <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }}
                 className={`flex min-h-28 items-center gap-4 rounded-md border border-dashed p-3 ${over ? 'ui-subtle' : ''}`} style={{ borderColor: 'var(--ui-border-strong)' }}>
                {value && <Media src={value} className="h-28 w-16 rounded object-cover" />}
                <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => input.current?.click()} className="ui-btn ui-btn-ghost">
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{busy ? 'Enviando…' : value ? 'Trocar' : 'Escolher ou arrastar'}
                    </button>
                    {value && !required && <button type="button" onClick={() => onChange('')} className="ui-btn ui-btn-ghost">Tirar</button>}
                </div>
            </div>
            {error ? <p role="alert" className="mt-1 ui-neg">{error}</p> : hint && <p className="mt-1 text-[12px] ui-faint">{hint}</p>}
        </div>
    );
};
