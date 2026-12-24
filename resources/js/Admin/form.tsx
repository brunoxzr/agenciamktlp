import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

/* =====================================================================
 * Peças dos formulários do admin: painel lateral com rodapé fixo,
 * campo com dica/contador/erro, etiquetas e interruptor.
 * ===================================================================== */

interface DrawerProps {
    open: boolean;
    title: string;
    onClose: () => void;
    onSubmit: () => void;
    /** Há alterações não salvas: pede confirmação antes de fechar. */
    dirty?: boolean;
    processing?: boolean;
    submitLabel?: string;
    errors?: Record<string, string | undefined>;
    tabs?: React.ReactNode;
    wide?: boolean;
    children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
    open, title, onClose, onSubmit, dirty, processing, submitLabel = 'Salvar', errors = {}, tabs, wide, children,
}) => {
    const formRef = useRef<HTMLFormElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const messages = Object.values(errors).filter(Boolean) as string[];

    const close = () => {
        if (!dirty || window.confirm('Descartar as alterações que ainda não foram salvas?')) onClose();
    };
    const closeRef = useRef(close);
    closeRef.current = close;

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeRef.current();
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                formRef.current?.requestSubmit();
            }
        };
        document.addEventListener('keydown', onKey);
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = overflow;
        };
    }, [open]);

    useEffect(() => {
        if (messages.length) bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, [messages.join('|')]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[65] flex justify-end bg-black/45" onMouseDown={close}>
            <form
                ref={formRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onMouseDown={(e) => e.stopPropagation()}
                onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
                className={`ui-surface flex h-full w-full flex-col border-l ui-b shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}
            >
                <header className="flex shrink-0 items-center justify-between gap-6 border-b ui-b px-6 py-4">
                    <h2 className="text-base font-semibold">{title}</h2>
                    <button type="button" onClick={close} aria-label="Fechar" className="ui-faint hover:opacity-70">
                        <X className="h-4 w-4" />
                    </button>
                </header>
                {tabs}
                <div ref={bodyRef} className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-6">
                    {messages.length > 0 && (
                        <div role="alert" className="rounded-lg border ui-b ui-subtle p-4 ui-neg">
                            <p className="flex items-center gap-2 font-medium"><AlertCircle className="h-4 w-4" /> Falta ajustar antes de salvar:</p>
                            <ul className="mt-1 list-disc pl-6">{messages.map((m) => <li key={m}>{m}</li>)}</ul>
                        </div>
                    )}
                    {children}
                </div>
                <footer className="flex shrink-0 items-center justify-between gap-4 border-t ui-b px-6 py-3">
                    <span className="hidden text-[12px] ui-faint sm:block">Ctrl+S salva · Esc fecha</span>
                    <div className="ml-auto flex gap-2">
                        <button type="button" onClick={close} className="ui-btn ui-btn-ghost">Cancelar</button>
                        <button type="submit" disabled={processing} className="ui-btn ui-btn-primary disabled:opacity-50">
                            {processing ? 'Salvando…' : submitLabel}
                        </button>
                    </div>
                </footer>
            </form>
        </div>
    );
};

interface FieldProps {
    label: string;
    hint?: React.ReactNode;
    error?: string;
    required?: boolean;
    /** Mostra contador "atual/ideal" (usado nos textos que viram resultado no Google). */
    count?: { value: string; ideal: number };
    children: React.ReactElement;
}

export const Field: React.FC<FieldProps> = ({ label, hint, error, required, count, children }) => (
    <label className="block">
        <span className="mb-1.5 flex items-baseline justify-between gap-3">
            <span className="font-medium">{label}{required && <span className="ui-neg"> *</span>}</span>
            {count && (
                <span className={`text-[12px] tabular-nums ${count.value.length > count.ideal ? 'ui-neg' : 'ui-faint'}`}>
                    {count.value.length}/{count.ideal}
                </span>
            )}
        </span>
        {children}
        {error ? <span className="mt-1 block text-[12px] ui-neg">{error}</span>
            : hint ? <span className="mt-1 block text-[12px] ui-faint">{hint}</span> : null}
    </label>
);

/** Etiquetas: Enter ou vírgula adiciona, Backspace apaga a última. */
export const TagInput: React.FC<{ value: string[]; onChange: (v: string[]) => void; placeholder?: string }> = ({ value, onChange, placeholder }) => {
    const [text, setText] = useState('');
    const add = (raw: string) => {
        const next = raw.split(',').map((t) => t.trim()).filter((t) => t && !value.includes(t));
        if (next.length) onChange([...value, ...next]);
        setText('');
    };

    return (
        <span className="ui-input flex flex-wrap items-center gap-1.5">
            {value.map((t) => (
                <span key={t} className="ui-badge ui-surface">
                    {t}
                    <button type="button" aria-label={`Remover ${t}`} onClick={(e) => { e.preventDefault(); onChange(value.filter((x) => x !== t)); }}>
                        <X className="h-3 w-3" />
                    </button>
                </span>
            ))}
            <input
                value={text}
                onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); add(text); }
                    if (e.key === 'Backspace' && !text) onChange(value.slice(0, -1));
                }}
                onBlur={() => add(text)}
                placeholder={value.length ? '' : placeholder}
                className="min-w-32 flex-1 border-0 bg-transparent p-0 outline-none"
            />
        </span>
    );
};

export const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }> = ({ checked, onChange, label, hint }) => (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 py-2.5 text-left">
        <span>
            <span className="block">{label}</span>
            {hint && <span className="block text-[12px] ui-faint">{hint}</span>}
        </span>
        <span className="relative h-5 w-9 shrink-0 rounded-full transition" style={{ background: checked ? 'var(--ui-primary)' : 'var(--ui-border-strong)' }}>
            <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${checked ? 'left-4.5' : 'left-0.5'}`} style={{ background: '#fff' }} />
        </span>
    </button>
);
