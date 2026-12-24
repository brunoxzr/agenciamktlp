import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Edit3, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Media, MediaUpload } from './MediaUpload';
import { Drawer, Field, TagInput, Toggle } from './form';

/* =====================================================================
 * Cadastro simples do admin (lista + painel lateral). Cada tela só
 * descreve os campos; salvar, excluir, buscar e erros vêm daqui.
 * ===================================================================== */

export type CrudField = {
    name: string;
    label: string;
    type?: 'text' | 'textarea' | 'url' | 'select' | 'tags' | 'image' | 'video' | 'number' | 'toggle' | 'timeline';
    required?: boolean;
    hint?: string;
    placeholder?: string;
    options?: Record<string, string>;
    /** Metade da largura (dois campos lado a lado). */
    half?: boolean;
    /** Valor inicial no cadastro novo. */
    initial?: string | boolean;
};

type Row = { id: number; order: number; [key: string]: any };

interface Props {
    title: string;
    subtitle?: string;
    tabs?: React.ReactNode;
    /** Ex.: "depoimento" — usado nos botões e confirmações. */
    noun: string;
    feminine?: boolean;
    endpoint: string;
    rows: Row[];
    fields: CrudField[];
    primary: (row: Row) => string;
    secondary?: (row: Row) => string;
    image?: (row: Row) => string | null | undefined;
    /** Botões extras em cada linha. */
    actions?: (row: Row) => React.ReactNode;
    /** Lista sem posição definida à mão. */
    noOrder?: boolean;
}

type Milestone = { year: string; title: string; text: string };
const TimelineInput: React.FC<{ label: string; value: Milestone[]; onChange: (v: Milestone[]) => void }> = ({ label, value, onChange }) => {
    const edit = (i: number, k: keyof Milestone, v: string) => onChange(value.map((m, n) => (n === i ? { ...m, [k]: v } : m)));
    return (
        <div>
            <span className="mb-1.5 block font-semibold">{label}</span>
            <div className="space-y-2">
                {value.map((m, i) => (
                    <div key={i} className="grid grid-cols-[6rem_1fr_auto] gap-2 rounded-md p-2.5 ui-subtle">
                        <input className="ui-input" aria-label="Ano" placeholder="2024" value={m.year} onChange={(e) => edit(i, 'year', e.target.value)} />
                        <input className="ui-input" aria-label="Título do marco" placeholder="O que aconteceu" value={m.title} onChange={(e) => edit(i, 'title', e.target.value)} />
                        <button type="button" className="ui-icon" aria-label="Remover marco" onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 className="h-4 w-4" /></button>
                        <input className="ui-input col-span-3" aria-label="Detalhe do marco" placeholder="Detalhe (opcional)" value={m.text ?? ''} onChange={(e) => edit(i, 'text', e.target.value)} />
                    </div>
                ))}
            </div>
            <button type="button" className="ui-btn ui-btn-ghost mt-2" onClick={() => onChange([...value, { year: '', title: '', text: '' }])}><Plus className="h-4 w-4" /> Adicionar marco</button>
        </div>
    );
};

export const CrudPage: React.FC<Props> = ({ title, subtitle, tabs, noun, feminine, endpoint, rows, fields, primary, secondary, image, actions, noOrder }) => {
    const blank = (order: number): Record<string, any> => ({
        ...Object.fromEntries(fields.map((f) => [f.name, f.type === 'tags' || f.type === 'timeline' ? [] : f.type === 'toggle' ? f.initial ?? true : f.initial ?? ''])),
        order,
    });

    const [editing, setEditing] = useState<Row | null>(null);
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, setDefaults, post, put, delete: destroy, processing, errors, clearErrors, isDirty } = useForm<Record<string, any>>(blank(1));
    const set = (name: string, value: unknown) => setData((current: Record<string, any>) => ({ ...current, [name]: value }));

    const newLabel = `${feminine ? 'Nova' : 'Novo'} ${noun}`;

    const start = (row: Row | null) => {
        const values = row
            ? Object.fromEntries(Object.entries(blank(row.order)).map(([k, v]) => [k, row[k] ?? v]))
            : blank(rows.length + 1);
        setEditing(row);
        setDefaults(values);
        setData(values);
        clearErrors();
        setOpen(true);
    };

    const save = () => {
        const options = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) put(`${endpoint}/${editing.id}`, options);
        else post(endpoint, options);
    };

    const term = search.trim().toLowerCase();
    const visible = rows.filter((r) => !term || `${primary(r)} ${secondary?.(r) ?? ''}`.toLowerCase().includes(term));

    const control = (f: CrudField) => {
        const common = { className: 'ui-input', required: f.required, placeholder: f.placeholder, value: data[f.name] ?? '' };
        if (f.type === 'textarea') return <textarea {...common} rows={5} onChange={(e) => set(f.name, e.target.value)} />;
        if (f.type === 'select') {
            return (
                <select {...common} onChange={(e) => set(f.name, e.target.value)}>
                    {Object.entries(f.options ?? {}).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
            );
        }
        return <input {...common} type={f.type ?? 'text'} onChange={(e) => set(f.name, e.target.value)} />;
    };

    return (
        <AdminLayout
            title={title}
            subtitle={subtitle}
            headerAction={<button onClick={() => start(null)} className="ui-btn ui-btn-primary"><Plus className="h-4 w-4" /> {newLabel}</button>}
        >
            <Head title={`${title} — Agência LP`} />

            {tabs}
            {rows.length > 6 && (
                <div className="relative max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ui-faint" />
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar" className="ui-input !pl-9" />
                </div>
            )}

            {visible.length === 0 ? (
                <div className="ui-panel px-6 py-12 text-center ui-faint">
                    {rows.length ? 'Nada encontrado com essa busca.' : `Nada cadastrado ainda. Comece em “${newLabel}”.`}
                </div>
            ) : (
                <ul className="ui-panel ui-divide overflow-hidden">
                    {visible.map((row) => (
                        <li key={row.id} className="flex items-center gap-4 p-3">
                            {!noOrder && <span className="w-6 text-center text-[12px] tabular-nums ui-faint">{row.order}</span>}
                            {image && (
                                image(row)
                                    ? <Media src={image(row)!} className="h-16 w-10 shrink-0 rounded object-cover" />
                                    : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md ui-subtle ui-faint">{primary(row).slice(0, 1)}</span>
                            )}
                            <button type="button" onClick={() => start(row)} className="min-w-0 flex-1 text-left">
                                <span className="block truncate font-medium">{primary(row)}</span>
                                {secondary && <span className="block truncate text-[12px] ui-faint">{secondary(row)}</span>}
                            </button>
                            {row.active === false && <span className="ui-badge">Oculto</span>}
                            {actions?.(row)}
                            {row.url && <a href={row.url} target="_blank" rel="noreferrer" title="Abrir link" className="ui-icon"><ExternalLink className="h-4 w-4" /></a>}
                            <button onClick={() => start(row)} title="Editar" className="ui-icon"><Edit3 className="h-4 w-4" /></button>
                            <button
                                title="Excluir" className="ui-icon hover:!text-[var(--ui-neg)]"
                                onClick={() => { if (confirm(`Excluir “${primary(row)}” do site? Essa ação não tem volta.`)) destroy(`${endpoint}/${row.id}`, { preserveScroll: true }); }}
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <Drawer
                open={open}
                title={editing ? `Editar ${noun}` : newLabel}
                onClose={() => setOpen(false)}
                onSubmit={save}
                dirty={isDirty}
                processing={processing}
                errors={errors as Record<string, string>}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    {fields.map((f) => (
                        <div key={f.name} className={f.half ? '' : 'sm:col-span-2'}>
                            {f.type === 'toggle' ? (
                                <Toggle label={f.label} hint={f.hint} checked={!!data[f.name]} onChange={(v) => set(f.name, v)} />
                            ) : f.type === 'image' || f.type === 'video' ? (
                                <MediaUpload label={f.label} kind={f.type} hint={f.hint} value={data[f.name] ?? ''} onChange={(v) => set(f.name, v)} required={f.required} />
                            ) : f.type === 'timeline' ? (
                                <TimelineInput label={f.label} value={data[f.name] ?? []} onChange={(v) => set(f.name, v)} />
                            ) : f.type === 'tags' ? (
                                // etiquetas não podem ficar dentro de <label>: o clique cairia no botão de remover
                                <div>
                                    <span className="mb-1.5 block font-medium">{f.label}</span>
                                    <TagInput value={data[f.name] ?? []} onChange={(v) => set(f.name, v)} placeholder={f.placeholder} />
                                </div>
                            ) : (
                                <Field label={f.label} required={f.required} hint={f.hint} error={(errors as Record<string, string>)[f.name]}>
                                    {control(f)}
                                </Field>
                            )}
                        </div>
                    ))}
                    {!noOrder && (
                        <Field label="Posição na lista" hint="Número menor aparece primeiro.">
                            <input type="number" className="ui-input" value={data.order} onChange={(e) => set('order', parseInt(e.target.value) || 0)} />
                        </Field>
                    )}
                </div>
            </Drawer>
        </AdminLayout>
    );
};
