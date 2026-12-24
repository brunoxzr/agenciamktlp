import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, CalendarPlus, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Empty, Panel, Status, day, phone, when } from '../../Admin/ui';
import { OrderFields } from './Orders';
import { Appointment, Options, Order as O, Ref } from '../../types';
import { wa } from '../../Site/kit';

interface Props {
    order: O & { tasks: { id: number; title: string; done: boolean }[]; logs: { id: number; text: string; created_at: string; user: Ref | null }[]; events: Appointment[] };
    statuses: Options; priorities: Options; team: Ref[]; services: string[]; eventTypes: Options;
}

export default function Order({ order, statuses, priorities, team, services, eventTypes }: Props) {
    const c = order.client!;
    const [task, setTask] = useState('');
    const f = useForm({
        title: order.title, service: order.service ?? '', status: order.status, priority: order.priority, due_at: order.due_at ?? '',
        value: order.value_cents === null ? '' : (order.value_cents / 100).toFixed(2), user_id: order.user_id ? String(order.user_id) : '', notes: order.notes ?? '',
    });
    const base = `/admin/comandas/${order.id}`;
    const keep = { preserveScroll: true, preserveState: true };

    return (
        <AdminLayout title={order.title} subtitle={<span className="flex flex-wrap items-center gap-3">{order.code}<Status value={order.status} label={statuses[order.status]} />Aberta em {when(order.created_at)} {order.source === 'site' ? 'pelo site' : 'no painel'}</span>}
            headerAction={<div className="flex flex-wrap gap-2">
                <Link href="/admin/comandas" className="ui-btn ui-btn-ghost"><ArrowLeft className="h-4 w-4" />Quadro</Link>
                {c.phone && <a className="ui-btn ui-btn-primary" target="_blank" rel="noopener noreferrer" href={wa(c.phone, `Olá, ${c.name.split(' ')[0]}! Aqui é da Agência LP, sobre a comanda ${order.code}.`)}><MessageCircle className="h-4 w-4" />Chamar no WhatsApp</a>}
            </div>}>
            <Head title={`${order.code} | Agência LP`} />
            <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
                <div className="space-y-5">
                    {order.answers && (
                        <Panel title="O que o cliente respondeu">
                            <dl className="ui-divide">{order.answers.map((a) => <div key={a.label} className="grid gap-x-4 py-2.5 sm:grid-cols-[8rem_1fr]"><dt className="ui-soft">{a.label}</dt><dd className="font-medium">{a.value}</dd></div>)}</dl>
                            {order.recommendation && <p className="mt-3 rounded-r-2xl p-4 ui-subtle"><strong>O site indicou:</strong> {order.recommendation}</p>}
                        </Panel>
                    )}
                    <Panel title="Comanda">
                        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); f.put(base, { preserveScroll: true, onSuccess: () => f.setDefaults() }); }}>
                            <OrderFields f={f} {...{ statuses, priorities, team, services }} />
                            <div className="flex justify-between gap-3">
                                <button type="button" className="ui-btn ui-btn-danger" onClick={() => confirm(`Excluir a comanda ${order.code}? As tarefas e o histórico somem junto.`) && router.delete(base)}><Trash2 className="h-4 w-4" />Excluir</button>
                                <button className="ui-btn ui-btn-primary" disabled={f.processing || !f.isDirty}>{f.processing ? 'Salvando…' : 'Salvar comanda'}</button>
                            </div>
                        </form>
                    </Panel>
                </div>
                <div className="space-y-5">
                    <Panel title="Cliente" action={<Link href={`/admin/clientes/${c.id}`} className="font-semibold ui-lp">Ver cadastro</Link>}>
                        <p className="text-base font-bold">{c.name}</p>
                        <p className="ui-soft">{[c.business, c.city].filter(Boolean).join(' · ')}</p>
                        <p className="ui-soft">{phone(c.phone)}</p>
                    </Panel>
                    <Panel title="Tarefas">
                        <ul>{order.tasks.map((t) => (
                            <li key={t.id} className="group flex items-center gap-3 py-1">
                                <label className="flex flex-1 cursor-pointer items-center gap-3 py-1"><input type="checkbox" className="h-4 w-4 accent-lp" checked={t.done} onChange={() => router.patch(`${base}/tarefas/${t.id}`, { done: !t.done }, keep)} /><span className={t.done ? 'line-through ui-faint' : ''}>{t.title}</span></label>
                                <button aria-label={`Remover ${t.title}`} className="ui-icon" onClick={() => router.delete(`${base}/tarefas/${t.id}`, keep)}><Trash2 className="h-4 w-4" /></button>
                            </li>))}</ul>
                        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (task.trim()) router.post(`${base}/tarefas`, { title: task }, { ...keep, onSuccess: () => setTask('') }); }}>
                            <input className="ui-input" aria-label="Nova tarefa" placeholder="Ex.: aprovar roteiro" maxLength={200} value={task} onChange={(e) => setTask(e.target.value)} />
                            <button className="ui-btn ui-btn-ghost" aria-label="Adicionar tarefa"><Plus className="h-4 w-4" /></button>
                        </form>
                    </Panel>
                    <Panel title="Na agenda" action={<Link href={`/admin/agenda?comanda=${order.id}`} className="flex items-center gap-1.5 font-semibold ui-lp"><CalendarPlus className="h-4 w-4" />Marcar</Link>}>
                        {order.events.length ? <ul className="ui-divide">{order.events.map((e) => <li key={e.id} className="py-2.5"><strong>{day(e.starts_at)}, {e.starts_at.slice(11, 16)}</strong><span className="block ui-soft">{eventTypes[e.type]} · {e.title}</span></li>)}</ul> : <Empty>Nenhuma gravação ou reunião marcada.</Empty>}
                    </Panel>
                    <Panel title="Histórico"><ol className="space-y-3">{order.logs.map((l) => <li key={l.id} className="border-l-[3px] border-[var(--ui-border-strong)] pl-3"><span className="block">{l.text}</span><span className="text-[13px] ui-faint">{when(l.created_at)}{l.user && `, ${l.user.name}`}</span></li>)}</ol></Panel>
                </div>
            </div>
        </AdminLayout>
    );
}
