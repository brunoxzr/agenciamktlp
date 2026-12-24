import React from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, MessageCircle, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Due, Empty, Panel, Status, brl, when } from '../../Admin/ui';
import { ClientFields, blankClient } from './Clients';
import { Client as C, Options, Order, Ref } from '../../types';
import { wa } from '../../Site/kit';

interface Props { client: C & { orders: Order[]; notes: { id: number; body: string; created_at: string; user: Ref | null }[] }; types: Options; stages: Options; statuses: Options }

export default function Client({ client, types, stages, statuses }: Props) {
    const f = useForm(Object.fromEntries(Object.keys(blankClient).map((k) => [k, (client as any)[k] ?? ''])) as typeof blankClient);
    const note = useForm({ body: '' });
    const base = `/admin/clientes/${client.id}`;
    return (
        <AdminLayout title={client.name} subtitle={[client.business, client.city].filter(Boolean).join(' · ')}
            headerAction={<div className="flex flex-wrap gap-2"><Link href="/admin/clientes" className="ui-btn ui-btn-ghost"><ArrowLeft className="h-4 w-4" />Clientes</Link>{client.phone && <a className="ui-btn ui-btn-primary" target="_blank" rel="noopener noreferrer" href={wa(client.phone)}><MessageCircle className="h-4 w-4" />Chamar no WhatsApp</a>}</div>}>
            <Head title={`${client.name} | Agência LP`} />
            <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
                <div className="space-y-5">
                    <Panel title="Comandas">
                        {client.orders.length ? <ul className="ui-divide">{client.orders.map((o) => <li key={o.id}><Link href={`/admin/comandas/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:opacity-70"><span className="min-w-0 flex-1 basis-60"><strong className="block truncate">{o.title}</strong><span className="ui-soft">{o.code} · <Due date={o.due_at} closed={['entregue', 'cancelada'].includes(o.status)} /></span></span><span className="tabular-nums">{o.value_cents === null ? '' : brl(o.value_cents)}</span><Status value={o.status} label={statuses[o.status]} /></Link></li>)}</ul> : <Empty>Nenhuma comanda ainda.</Empty>}
                    </Panel>
                    <Panel title="Cadastro">
                        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); f.put(base, { preserveScroll: true, onSuccess: () => f.setDefaults() }); }}>
                            <ClientFields {...{ f, types, stages }} />
                            <div className="flex justify-between gap-3">
                                <button type="button" className="ui-btn ui-btn-danger" onClick={() => confirm(`Remover ${client.name} do cadastro? As anotações somem junto.`) && router.delete(base)}><Trash2 className="h-4 w-4" />Remover</button>
                                <button className="ui-btn ui-btn-primary" disabled={f.processing || !f.isDirty}>Salvar cadastro</button>
                            </div>
                        </form>
                    </Panel>
                </div>
                <Panel title="Anotações">
                    <form onSubmit={(e) => { e.preventDefault(); note.post(`${base}/notas`, { preserveScroll: true, onSuccess: () => note.reset() }); }}>
                        <textarea rows={3} className="ui-input" aria-label="Nova anotação" placeholder="O que foi combinado, preferências, próximos passos" value={note.data.body} onChange={(e) => note.setData('body', e.target.value)} />
                        <button className="ui-btn ui-btn-ghost mt-2" disabled={note.processing || !note.data.body.trim()}>Anotar</button>
                    </form>
                    <ul className="mt-4 ui-divide">{client.notes.map((n) => <li key={n.id} className="flex gap-3 py-3"><div className="flex-1"><p className="whitespace-pre-line">{n.body}</p><p className="mt-1 text-[13px] ui-faint">{when(n.created_at)}{n.user && `, ${n.user.name}`}</p></div><button className="ui-icon" aria-label="Apagar anotação" onClick={() => confirm('Apagar esta anotação?') && router.delete(`${base}/notas/${n.id}`, { preserveScroll: true })}><Trash2 className="h-4 w-4" /></button></li>)}</ul>
                </Panel>
            </div>
        </AdminLayout>
    );
}
