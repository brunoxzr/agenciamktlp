import React, { useMemo, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Globe, Plus, Search } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Drawer, Field } from '../../Admin/form';
import { Due, Empty, Money, Panel, Select, Status, brl } from '../../Admin/ui';
import { Options, Order, Ref } from '../../types';

type Row = Order & { tasks_count: number; done_count: number };
interface Props { orders: Row[]; statuses: Options; priorities: Options; team: Ref[]; services: string[]; clients: (Ref & { business: string | null })[] }

export default function Orders({ orders, statuses, priorities, team, services, clients }: Props) {
    const [view, setView] = useState<'quadro' | 'lista'>(() => (localStorage.getItem('lp_comandas') as 'lista') || 'quadro');
    const [search, setSearch] = useState('');
    const [who, setWho] = useState('');
    const [open, setOpen] = useState(false);
    const [drag, setDrag] = useState<number | null>(null);
    const [over, setOver] = useState('');
    const f = useForm({ client_id: '', client_name: '', client_phone: '', title: '', service: '', status: 'nova', priority: 'normal', value: '', due_at: '', user_id: '', notes: '' });

    const visible = useMemo(() => {
        const t = search.trim().toLowerCase();
        return orders.filter((o) => (!t || `${o.code} ${o.title} ${o.client?.name} ${o.client?.business ?? ''} ${o.client?.phone ?? ''}`.toLowerCase().includes(t))
            && (!who || (who === '0' ? !o.user_id : o.user_id === Number(who))));
    }, [orders, search, who]);

    const change = (v: 'quadro' | 'lista') => { setView(v); localStorage.setItem('lp_comandas', v); };
    const move = (id: number, status: string) => {
        if (orders.find((o) => o.id === id)?.status === status) return;
        router.optimistic((p: any) => ({ orders: p.orders.map((o: Row) => (o.id === id ? { ...o, status } : o)) }))
            .patch(`/admin/comandas/${id}/etapa`, { status }, { preserveScroll: true, preserveState: true });
    };

    return (
        <AdminLayout wide title="Comandas" subtitle="Todo pedido do site cai em Nova. Arraste ou troque a etapa conforme anda."
            headerAction={<button className="ui-btn ui-btn-primary" onClick={() => { f.reset(); f.clearErrors(); setOpen(true); }}><Plus className="h-4 w-4" />Abrir comanda</button>}>
            <Head title="Comandas | Agência LP" />
            <div className="flex flex-wrap gap-3">
                <div className="relative w-full sm:w-80"><Search className="pointer-events-none absolute left-3 top-[11px] h-4 w-4 ui-faint" /><input className="ui-input !pl-9" placeholder="Código, cliente ou serviço" aria-label="Buscar comanda" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
                <div className="w-48"><Select aria-label="Responsável" value={who} onChange={setWho} options={[{ id: 0, name: 'Sem responsável' }, ...team]} empty="Todo mundo" /></div>
                <div className="flex rounded-md border ui-b p-0.5 sm:ml-auto">
                    {(['quadro', 'lista'] as const).map((v) => <button key={v} onClick={() => change(v)} aria-pressed={view === v} className={`rounded px-4 font-semibold capitalize ${view === v ? 'ui-subtle' : 'ui-faint'}`}>{v}</button>)}
                </div>
            </div>

            {view === 'quadro' ? (
                <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
                    {Object.entries(statuses).map(([s, label]) => {
                        const items = visible.filter((o) => o.status === s);
                        const total = items.reduce((n, o) => n + (o.value_cents ?? 0), 0);
                        return (
                            <section key={s} aria-label={label} onDragOver={(e) => { e.preventDefault(); setOver(s); }} onDrop={() => { if (drag) move(drag, s); setDrag(null); setOver(''); }}
                                     className={`flex w-[17.5rem] shrink-0 snap-start flex-col rounded-md p-2.5 ui-subtle ${over === s && drag ? 'outline-2 outline-[var(--ui-primary)]' : ''}`}>
                                <header className="flex items-baseline justify-between px-1 pb-3 pt-1"><h2 className="font-bold">{label} <span className="ui-faint">{items.length}</span></h2>{total > 0 && <span className="ui-soft">{brl(total)}</span>}</header>
                                <div className="min-h-40 flex-1 space-y-2">
                                    {items.map((o) => (
                                        <article key={o.id} draggable onDragStart={() => setDrag(o.id)} onDragEnd={() => { setDrag(null); setOver(''); }}
                                                 className={`ui-panel cursor-grab p-3.5 ${o.priority === 'alta' ? '!border-l-4 !border-l-[var(--ui-neg)]' : ''} ${drag === o.id ? 'opacity-40' : ''}`}>
                                            <Link href={`/admin/comandas/${o.id}`} draggable={false} className="block hover:opacity-70">
                                                <span className="flex items-center justify-between text-[13px] ui-faint">{o.code}{o.source === 'site' && <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" />site</span>}</span>
                                                <strong className="mt-1 block leading-snug">{o.title}</strong>
                                                <span className="ui-soft">{o.client?.name}</span>
                                            </Link>
                                            <div className="mt-2.5 flex flex-wrap justify-between gap-x-3 text-[13px]"><Due date={o.due_at} closed={['entregue', 'cancelada'].includes(s)} />{o.value_cents !== null && <span className="tabular-nums">{brl(o.value_cents)}</span>}</div>
                                            {o.tasks_count > 0 && <div className="mt-2.5 h-1 ui-subtle" title={`${o.done_count} de ${o.tasks_count} tarefas`}><div className="h-1 bg-[var(--ui-primary)]" style={{ width: `${(o.done_count / o.tasks_count) * 100}%` }} /></div>}
                                            <select aria-label={`Etapa de ${o.code}`} value={o.status} onChange={(e) => move(o.id, e.target.value)} className="mt-2.5 w-full rounded border ui-b bg-transparent px-2 py-1 text-[13px] ui-soft [&>option]:text-black">
                                                {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                            </select>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>
            ) : (
                <Panel flush>
                    {visible.length ? <div className="overflow-x-auto"><table className="ui-table"><thead><tr><th>Comanda</th><th>Cliente</th><th>Etapa</th><th>Prazo</th><th>Valor</th><th>Responsável</th></tr></thead>
                        <tbody>{visible.map((o) => <tr key={o.id}><td><Link href={`/admin/comandas/${o.id}`} className="font-semibold ui-lp">{o.code}</Link><span className="block">{o.title}</span></td><td>{o.client?.name}</td><td><Status value={o.status} label={statuses[o.status]} /></td><td><Due date={o.due_at} closed={['entregue', 'cancelada'].includes(o.status)} /></td><td className="tabular-nums">{o.value_cents === null ? 'A definir' : brl(o.value_cents)}</td><td>{o.user?.name ?? 'Ninguém'}</td></tr>)}</tbody></table></div>
                        : <div className="px-5"><Empty>Nenhuma comanda com esse filtro.</Empty></div>}
                </Panel>
            )}

            <Drawer open={open} title="Abrir comanda" onClose={() => setOpen(false)} onSubmit={() => f.post('/admin/comandas')} dirty={f.isDirty} processing={f.processing} errors={f.errors} submitLabel="Abrir comanda">
                <Field label="Cliente" error={f.errors.client_id}><Select value={f.data.client_id} onChange={(v) => f.setData('client_id', v)} empty="Cadastrar cliente novo" options={clients.map((c) => ({ id: c.id, name: c.business ? `${c.name} (${c.business})` : c.name }))} /></Field>
                {!f.data.client_id && <div className="grid gap-4 sm:grid-cols-2"><Field label="Nome do cliente" required error={f.errors.client_name}><input className="ui-input" value={f.data.client_name} onChange={(e) => f.setData('client_name', e.target.value)} /></Field><Field label="WhatsApp"><input className="ui-input" type="tel" value={f.data.client_phone} onChange={(e) => f.setData('client_phone', e.target.value)} /></Field></div>}
                <OrderFields f={f} {...{ statuses, priorities, team, services }} />
            </Drawer>
        </AdminLayout>
    );
}

export const OrderFields: React.FC<{ f: any; statuses: Options; priorities: Options; team: Ref[]; services: string[] }> = ({ f, statuses, priorities, team, services }) => (
    <>
        <Field label="Título" required error={f.errors.title}><input className="ui-input" value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="Ex.: Reel de inauguração" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Serviço"><input className="ui-input" list="servicos" value={f.data.service} onChange={(e) => f.setData('service', e.target.value)} /></Field>
            <datalist id="servicos">{services.map((s) => <option key={s} value={s} />)}</datalist>
            <Field label="Etapa"><Select value={f.data.status} onChange={(v) => f.setData('status', v)} options={statuses} /></Field>
            <Field label="Valor" error={f.errors.value}><Money value={f.data.value} onChange={(v) => f.setData('value', v)} /></Field>
            <Field label="Prazo" error={f.errors.due_at}><input type="date" className="ui-input" value={f.data.due_at} onChange={(e) => f.setData('due_at', e.target.value)} /></Field>
            <Field label="Responsável"><Select value={f.data.user_id} onChange={(v) => f.setData('user_id', v)} options={team} empty="Ninguém ainda" /></Field>
            <Field label="Prioridade"><Select value={f.data.priority} onChange={(v) => f.setData('priority', v)} options={priorities} /></Field>
        </div>
        <Field label="Observações"><textarea rows={4} className="ui-input" value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
    </>
);
