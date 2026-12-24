import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Due, Empty, Panel, brl, day, when } from '../../Admin/ui';
import { Appointment, Options, Order, Shared } from '../../types';

interface Props {
    stats: { new: number; open: number; open_value: number; delivered: number; delivered_value: number; clients: number };
    pipeline: { status: string; label: string; count: number; value: number }[];
    weeks: { label: string; site: number; manual: number }[];
    fresh: Order[]; due: Order[]; alertDays: number; events: Appointment[]; eventTypes: Options;
}

const Weeks: React.FC<{ weeks: Props['weeks'] }> = ({ weeks }) => {
    const [at, setAt] = useState<number | null>(null);
    const max = Math.max(4, ...weeks.map((w) => w.site + w.manual));
    return (
        <>
            <div className="mb-4 flex gap-5 ui-soft">
                <span className="flex items-center gap-2"><i className="h-3 w-3 bg-[var(--ui-primary)]" />Pelo site</span>
                <span className="flex items-center gap-2"><i className="h-3 w-3 bg-[var(--ui-text-faint)]" />Abertas no painel</span>
            </div>
            <div className="flex h-44 items-end gap-2 border-b ui-b" onMouseLeave={() => setAt(null)}>
                {weeks.map((w, i) => {
                    const total = w.site + w.manual;
                    return (
                        <div key={w.label} tabIndex={0} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} aria-label={`Semana de ${w.label}: ${w.site} pelo site, ${w.manual} no painel`}
                             className="relative flex h-full flex-1 flex-col items-center justify-end gap-0.5">
                            {at === i && <div className="ui-surface absolute bottom-full z-10 -mb-8 whitespace-nowrap rounded border ui-b px-3 py-2 text-[13px] shadow-lg">Semana de {w.label}<br />{w.site} pelo site, {w.manual} no painel</div>}
                            {total > 0 && <span className="mb-0.5 font-semibold tabular-nums">{total}</span>}
                            {w.manual > 0 && <span className="w-full max-w-9 rounded-t-[3px] bg-[var(--ui-text-faint)]" style={{ height: `${(w.manual / max) * 80}%` }} />}
                            {w.site > 0 && <span className={`w-full max-w-9 bg-[var(--ui-primary)] ${w.manual ? '' : 'rounded-t-[3px]'}`} style={{ height: `${(w.site / max) * 80}%` }} />}
                        </div>
                    );
                })}
            </div>
            <div className="mt-2 flex gap-2 text-center text-[12px] tabular-nums ui-faint">{weeks.map((w) => <span key={w.label} className="flex-1">{w.label}</span>)}</div>
        </>
    );
};

export default function Dashboard({ stats, pipeline, weeks, fresh, due, alertDays, events, eventTypes }: Props) {
    const name = usePage<Shared>().props.auth.user!.name.split(' ')[0];
    const h = new Date().getHours();
    const hello = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const cells: [string, string, string, string][] = [
        ['Esperando resposta', String(stats.new), stats.new ? 'comandas novas' : 'tudo respondido', '/admin/comandas'],
        ['Em aberto', String(stats.open), `${brl(stats.open_value)} em jogo`, '/admin/comandas'],
        ['Entregues no mês', String(stats.delivered), brl(stats.delivered_value), '/admin/comandas'],
        ['Contatos novos no mês', String(stats.clients), 'no cadastro de clientes', '/admin/clientes'],
    ];
    return (
        <AdminLayout title={`${hello}, ${name}`}>
            <Head title="Visão geral | Agência LP" />
            <div className="ui-panel grid grid-cols-2 overflow-hidden lg:grid-cols-4">
                {cells.map(([label, value, hint, href], i) => (
                    <Link key={label} href={href} className={`border-b ui-b p-5 lg:border-b-0 lg:border-r lg:last:border-r-0 ${i === 0 && stats.new ? '!border-transparent bg-lp text-white' : 'hover:ui-subtle'}`}>
                        <span className="block font-medium">{label}</span>
                        <span className="display mt-2 block text-4xl font-extrabold tabular-nums">{value}</span>
                        <span className={`mt-1 block ${i === 0 && stats.new ? '' : 'ui-soft'}`}>{hint}</span>
                    </Link>
                ))}
            </div>

            <Panel title="Onde está cada comanda" action={<Link href="/admin/comandas" className="font-semibold ui-lp">Abrir quadro</Link>}>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                    {pipeline.map((p) => (
                        <div key={p.status} className="ui-subtle p-3 last:rounded-r-2xl">
                            <span className="ui-soft">{p.label}</span>
                            <span className="display block text-2xl font-extrabold leading-8 tabular-nums">{p.count}</span>
                            <span className="ui-faint">{p.value ? brl(p.value) : 'sem valor'}</span>
                        </div>
                    ))}
                </div>
            </Panel>

            <div className="grid gap-5 lg:grid-cols-2">
                <Panel title="Chegaram agora">
                    {fresh.length ? <ul className="ui-divide">{fresh.map((o) => (
                        <li key={o.id}><Link href={`/admin/comandas/${o.id}`} className="flex items-center justify-between gap-4 py-3 hover:opacity-70">
                            <span className="min-w-0"><strong className="block truncate">{o.title}</strong><span className="ui-soft">{o.client?.name}</span></span>
                            <span className="shrink-0 ui-faint">{when(o.created_at)}</span>
                        </Link></li>))}</ul> : <Empty>Nenhuma comanda esperando resposta.</Empty>}
                </Panel>
                <Panel title={alertDays ? `Prazos dos próximos ${alertDays} dias` : 'Prazos de hoje'}>
                    {due.length ? <ul className="ui-divide">{due.map((o) => (
                        <li key={o.id}><Link href={`/admin/comandas/${o.id}`} className="flex items-center justify-between gap-4 py-3 hover:opacity-70">
                            <span className="min-w-0"><strong className="block truncate">{o.title}</strong><span className="ui-soft">{o.client?.name}</span></span>
                            <span className="shrink-0"><Due date={o.due_at} /></span>
                        </Link></li>))}</ul> : <Empty>Nada vencendo. Dá pra respirar.</Empty>}
                </Panel>
                <Panel title="Agenda da semana" action={<Link href="/admin/agenda" className="font-semibold ui-lp">Abrir agenda</Link>}>
                    {events.length ? <ul className="ui-divide">{events.map((e) => (
                        <li key={e.id} className="flex gap-4 py-3">
                            <span className="w-16 shrink-0"><strong className="block">{day(e.starts_at)}</strong><span className="ui-soft">{e.starts_at.slice(11, 16)}</span></span>
                            <span className="min-w-0"><strong className="block truncate">{e.title}</strong><span className="ui-soft">{[eventTypes[e.type], e.client?.name, e.place].filter(Boolean).join(' · ')}</span></span>
                        </li>))}</ul> : <Empty>Nenhum compromisso nos próximos sete dias.</Empty>}
                </Panel>
                <Panel title="Comandas por semana"><Weeks weeks={weeks} /></Panel>
            </div>
        </AdminLayout>
    );
}
