import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Flag, Plus } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Drawer, Field, Toggle } from '../../Admin/form';
import { Empty, Panel, Select, ymd } from '../../Admin/ui';
import { Appointment, Options, Order, Ref } from '../../types';

interface Props { month: string; events: Appointment[]; deadlines: Order[]; types: Options; clients: Ref[]; orders: { id: number; title: string }[]; team: Ref[] }
const WEEK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export default function Agenda({ month, events, deadlines, types, clients, orders, team }: Props) {
    const [y, m] = month.split('-').map(Number);
    const today = ymd();
    const [picked, setPicked] = useState(today.startsWith(month) ? today : `${month}-01`);
    const [editing, setEditing] = useState<Appointment | null>(null);
    const [open, setOpen] = useState(false);
    const f = useForm({ title: '', type: 'gravacao', starts_at: '', ends_at: '', place: '', order_id: '', client_id: '', user_id: '', notes: '', done: false });

    const start = (e: Appointment | null, order = '') => {
        const s = (v: unknown) => (v === null || v === undefined ? '' : String(v));
        const values = e
            ? { title: e.title, type: e.type, starts_at: e.starts_at, ends_at: s(e.ends_at), place: s(e.place), order_id: s(e.order_id), client_id: s(e.client_id), user_id: s(e.user_id), notes: s(e.notes), done: e.done }
            : { title: '', type: 'gravacao', starts_at: `${picked}T09:00`, ends_at: '', place: '', order_id: order, client_id: '', user_id: '', notes: '', done: false };
        setEditing(e); f.setDefaults(values); f.setData(values); f.clearErrors(); setOpen(true);
    };
    // vindo de uma comanda (?comanda=ID): já abre o formulário ligado a ela
    useEffect(() => {
        const id = new URLSearchParams(window.location.search).get('comanda');
        if (id) { start(null, id); window.history.replaceState(window.history.state, '', '/admin/agenda'); }
    }, []); // eslint-disable-line

    const save = () => {
        const done = { preserveScroll: true, onSuccess: () => setOpen(false) };
        if (editing) f.put(`/admin/agenda/${editing.id}`, done); else f.post('/admin/agenda', done);
    };
    const go = (delta: number) => {
        const next = ymd(new Date(y, m - 1 + delta, 1));
        setPicked(next);
        router.get('/admin/agenda', { mes: next.slice(0, 7) }, { preserveState: true, preserveScroll: true });
    };

    const first = new Date(y, m - 1, 1).getDay();
    const cells = Array.from({ length: Math.ceil((first + new Date(y, m, 0).getDate()) / 7) * 7 }, (_, i) => ymd(new Date(y, m - 1, i - first + 1)));
    const of = (d: string) => ({ ev: events.filter((e) => e.starts_at.startsWith(d)), dl: deadlines.filter((o) => o.due_at === d) });
    const sel = of(picked);
    const late = (o: Order) => o.due_at! < today && o.status !== 'entregue';
    const name = new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

    return (
        <AdminLayout wide title="Agenda e prazos" subtitle="Gravações, reuniões e o prazo de cada comanda no mesmo calendário."
            headerAction={<button className="ui-btn ui-btn-primary" onClick={() => start(null)}><Plus className="h-4 w-4" />Marcar compromisso</button>}>
            <Head title="Agenda | Agência LP" />
            <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
                <Panel flush>
                    <div className="flex items-center gap-2 p-4">
                        <h2 className="mr-auto text-lg font-bold first-letter:uppercase">{name}</h2>
                        <button className="ui-icon" aria-label="Mês anterior" onClick={() => go(-1)}><ChevronLeft className="h-5 w-5" /></button>
                        <button className="ui-icon" aria-label="Próximo mês" onClick={() => go(1)}><ChevronRight className="h-5 w-5" /></button>
                    </div>
                    <div className="grid grid-cols-7 border-t ui-b text-center text-[13px] font-semibold ui-faint">{WEEK.map((w) => <span key={w} className="py-2">{w}</span>)}</div>
                    <div className="grid grid-cols-7">
                        {cells.map((d) => {
                            const { ev, dl } = of(d);
                            const n = ev.length + dl.length;
                            return (
                                <button key={d} onClick={() => setPicked(d)} aria-pressed={picked === d} aria-label={`${d.split('-').reverse().join('/')}, ${n} ${n === 1 ? 'item' : 'itens'}`}
                                        className={`flex min-h-16 min-w-0 flex-col gap-1 border-t border-r ui-b p-1.5 text-left sm:min-h-28 [&:nth-child(7n)]:border-r-0 ${picked === d ? 'ui-subtle' : ''} ${d.startsWith(month) ? '' : 'opacity-40'}`}>
                                    <span className={`grid h-6 w-6 place-items-center font-semibold tabular-nums ${d === today ? 'rounded-r-full rounded-l-[3px] bg-lp text-white' : ''}`}>{Number(d.slice(8))}</span>
                                    {ev.slice(0, 2).map((e) => <span key={e.id} className={`hidden truncate rounded-r-full bg-[var(--ui-primary)] px-1.5 text-[12px] text-white sm:block ${e.done ? 'line-through opacity-60' : ''}`}>{e.starts_at.slice(11, 16)} {e.title}</span>)}
                                    {dl.slice(0, 2).map((o) => <span key={o.id} className={`hidden items-center gap-1 text-[12px] font-medium sm:flex ${late(o) ? 'ui-neg' : ''}`}><Flag className="h-3 w-3 shrink-0" /><span className="truncate">{o.title}</span></span>)}
                                    {n > 0 && <span className="flex gap-1 sm:hidden">{ev.length > 0 && <i className="h-2 w-2 bg-[var(--ui-primary)]" />}{dl.length > 0 && <i className={`h-2 w-2 rounded-full ${dl.some(late) ? 'bg-[var(--ui-neg)]' : 'bg-[var(--ui-text)]'}`} />}</span>}
                                    {Math.max(0, ev.length - 2) + Math.max(0, dl.length - 2) > 0 && <span className="hidden text-[12px] ui-faint sm:block">mais {Math.max(0, ev.length - 2) + Math.max(0, dl.length - 2)}</span>}
                                </button>
                            );
                        })}
                    </div>
                </Panel>
                <Panel title={<span className="block first-letter:uppercase">{new Date(`${picked}T12:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>}>
                    {sel.ev.length + sel.dl.length === 0 && <Empty>Dia livre.</Empty>}
                    <ul className="ui-divide">
                        {sel.ev.map((e) => <li key={`e${e.id}`}><button onClick={() => start(e)} className="flex w-full gap-4 py-3 text-left hover:opacity-70"><strong className="w-11 shrink-0 tabular-nums">{e.starts_at.slice(11, 16)}</strong><span className="min-w-0"><strong className={`block ${e.done ? 'line-through' : ''}`}>{e.title}</strong><span className="ui-soft">{[types[e.type], e.client?.name, e.place, e.user?.name].filter(Boolean).join(' · ')}</span></span></button></li>)}
                        {sel.dl.map((o) => <li key={`o${o.id}`}><Link href={`/admin/comandas/${o.id}`} className="flex gap-4 py-3 hover:opacity-70"><span className="grid w-11 shrink-0 pt-0.5"><Flag className={`h-4 w-4 ${late(o) ? 'ui-neg' : ''}`} /></span><span><strong className="block">{o.title}</strong><span className={late(o) ? 'ui-neg' : 'ui-soft'}>{late(o) ? 'Prazo vencido' : o.status === 'entregue' ? 'Entregue' : 'Prazo da comanda'} · {o.client?.name}</span></span></Link></li>)}
                    </ul>
                </Panel>
            </div>
            <Drawer open={open} title={editing ? 'Editar compromisso' : 'Marcar compromisso'} onClose={() => setOpen(false)} onSubmit={save} dirty={f.isDirty} processing={f.processing} errors={f.errors}>
                <Field label="Título" required error={f.errors.title}><input className="ui-input" value={f.data.title} onChange={(e) => f.setData('title', e.target.value)} placeholder="Ex.: Gravação na loja" /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Tipo"><Select value={f.data.type} onChange={(v) => f.setData('type', v)} options={types} /></Field>
                    <Field label="Responsável"><Select value={f.data.user_id} onChange={(v) => f.setData('user_id', v)} options={team} empty="Ninguém ainda" /></Field>
                    <Field label="Começa" required error={f.errors.starts_at}><input type="datetime-local" className="ui-input" value={f.data.starts_at} onChange={(e) => f.setData('starts_at', e.target.value)} /></Field>
                    <Field label="Termina" error={f.errors.ends_at}><input type="datetime-local" className="ui-input" value={f.data.ends_at} onChange={(e) => f.setData('ends_at', e.target.value)} /></Field>
                </div>
                <Field label="Local"><input className="ui-input" value={f.data.place} onChange={(e) => f.setData('place', e.target.value)} /></Field>
                <Field label="Comanda" hint="Ligando a uma comanda, o cliente vem junto."><Select value={f.data.order_id} onChange={(v) => f.setData('order_id', v)} empty="Nenhuma" options={[
                    ...(editing?.order_id && !orders.some((o) => o.id === editing.order_id) ? [{ id: editing.order_id, name: 'Comanda encerrada' }] : []), ...orders.map((o) => ({ id: o.id, name: o.title }))]} /></Field>
                {!f.data.order_id && <Field label="Cliente"><Select value={f.data.client_id} onChange={(v) => f.setData('client_id', v)} empty="Nenhum" options={clients} /></Field>}
                <Field label="Observações"><textarea rows={3} className="ui-input" value={f.data.notes} onChange={(e) => f.setData('notes', e.target.value)} /></Field>
                {editing && <><Toggle label="Já aconteceu" checked={f.data.done} onChange={(v) => f.setData('done', v)} />
                    <button type="button" className="ui-btn ui-btn-danger" onClick={() => confirm(`Remover “${editing.title}” da agenda?`) && router.delete(`/admin/agenda/${editing.id}`, { preserveScroll: true, onSuccess: () => setOpen(false) })}>Remover da agenda</button></>}
            </Drawer>
        </AdminLayout>
    );
}
