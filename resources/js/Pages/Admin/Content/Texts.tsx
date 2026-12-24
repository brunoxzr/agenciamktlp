import React, { useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AdminLayout } from '../../../Admin/AdminLayout';
import { ContentTabs, Panel } from '../../../Admin/ui';
import { Field } from '../../../Admin/form';
import { MediaUpload } from '../../../Admin/MediaUpload';

type F = [string, string, ('area' | 'num')?];
const GROUPS: [string, F[]][] = [
    ['Abertura', [['hero_title', 'Título'], ['hero_text', 'Frase curta'], ['hero_cta', 'Botão']]],
    ['Número', [['proof_number', 'Número'], ['proof_text', 'O que ele significa']]],
    ['Títulos das seções', [['wall_title', 'Vídeos'], ['services_title', 'Serviços'], ['people_title', 'Quem faz'], ['faq_title', 'Dúvidas'], ['footer_title', 'Fechamento']]],
    ['Google', [['seo_title', 'Título da busca'], ['seo_description', 'Descrição da busca', 'area']]],
];
const IDEAL: Record<string, number> = { seo_title: 60, seo_description: 155 };

export default function Texts({ content }: { content: Record<string, string> }) {
    const f = useForm(content);
    useEffect(() => {
        if (!f.isDirty) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [f.isDirty]);

    return (
        <AdminLayout title="Conteúdo do site" subtitle="O que você publicar aqui muda no site na hora.">
            <Head title="Textos | Agência LP" />
            <ContentTabs />
            <form onSubmit={(e) => { e.preventDefault(); f.put('/admin/site/textos', { preserveScroll: true, onSuccess: () => f.setDefaults() }); }} className="space-y-5">
                {GROUPS.map(([title, fields]) => (
                    <Panel key={title} title={title}>
                        <div className="grid gap-4 md:grid-cols-2">
                            {fields.map(([k, label, type]) => {
                                const common = { className: 'ui-input', value: f.data[k] ?? '', maxLength: 400, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => f.setData(k, e.target.value) };
                                return <div key={k} className={type === 'area' ? 'md:col-span-2' : ''}><Field label={label} error={f.errors[k]} count={IDEAL[k] ? { value: f.data[k] ?? '', ideal: IDEAL[k] } : undefined}>{type === 'area' ? <textarea rows={2} {...common} /> : <input {...common} type={type === 'num' ? 'number' : 'text'} />}</Field></div>;
                            })}
                            {title === 'Abertura' && <div className="md:col-span-2"><MediaUpload label="Reel completo, com som" kind="video" required value={f.data.reel_video} onChange={(v) => f.setData('reel_video', v)} hint="Abre no botão “Assistir com som”." /></div>}
                        </div>
                    </Panel>
                ))}
                <div className="sticky bottom-0 flex items-center justify-end gap-4 border-t ui-b py-3" style={{ background: 'var(--ui-canvas)' }}>
                    {f.isDirty && <span className="ui-soft">Alterações ainda não publicadas</span>}
                    <button className="ui-btn ui-btn-primary" disabled={f.processing || !f.isDirty}>{f.processing ? 'Publicando…' : 'Publicar textos'}</button>
                </div>
            </form>
        </AdminLayout>
    );
}
