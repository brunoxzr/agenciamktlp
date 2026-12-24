import React from 'react';
import { Link, usePage } from '@inertiajs/react';

export const Panel: React.FC<{ title?: React.ReactNode; action?: React.ReactNode; flush?: boolean; className?: string; children: React.ReactNode }> = ({ title, action, flush, className = '', children }) => (
    <section className={`ui-panel ${flush ? 'overflow-hidden' : 'p-5'} ${className}`}>
        {title && <div className={`flex items-center justify-between gap-4 ${flush ? 'p-5 pb-3' : 'mb-4'}`}><h2 className="text-base font-bold">{title}</h2>{action}</div>}
        {children}
    </section>
);
export const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="py-4 ui-faint">{children}</p>;

const TONE: Record<string, string> = {
    nova: '!bg-[var(--ui-primary)] !text-white', conversa: '', proposta: '', producao: 'ui-lp', revisao: 'ui-warn', entregue: 'ui-pos', cancelada: 'ui-faint',
};
export const Status: React.FC<{ value: string; label: string }> = ({ value, label }) => <span className={`ui-badge ${TONE[value] ?? ''}`}>{label}</span>;

export const brl = (cents: number | null | undefined) => ((cents ?? 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
/** 'YYYY-MM-DD' de hoje no horário local. */
export const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
export const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
export const phone = (p: string | null | undefined) => {
    if (!p) return '';
    const m = p.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
    return m ? `(${m[1]}) ${m[2]}-${m[3]}` : `+${p}`;
};

/** Prazo com alerta: atrasado em vermelho, hoje e amanhã em destaque. */
export const Due: React.FC<{ date: string | null; closed?: boolean }> = ({ date, closed }) => {
    if (!date) return <span className="ui-faint">Sem prazo</span>;
    const days = Math.round((+new Date(`${date}T12:00:00`) - +new Date(`${ymd()}T12:00:00`)) / 864e5);
    if (closed) return <span>{day(date)}</span>;
    const text = days < 0 ? `${-days} ${days === -1 ? 'dia' : 'dias'} de atraso` : days === 0 ? 'hoje' : days === 1 ? 'amanhã' : null;
    return <span className={days < 0 ? 'font-semibold ui-neg' : days <= 1 ? 'font-semibold ui-warn' : ''}>{day(date)}{text && `, ${text}`}</span>;
};

/** Reais digitados como em maquininha; guarda o texto decimal que o servidor espera. */
export const Money: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
    <input inputMode="numeric" className="ui-input tabular-nums" placeholder="R$ 0,00" value={value === '' ? '' : brl(Math.round(Number(value) * 100))}
           onChange={(e) => { const c = Number(e.target.value.replace(/\D/g, '').slice(0, 10)); onChange(c ? (c / 100).toFixed(2) : ''); }} />
);

export const Select: React.FC<Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> & { options: Record<string, string> | { id: number; name: string }[]; empty?: string; onChange: (v: string) => void }> = ({ options, empty, onChange, ...rest }) => (
    <select className="ui-input" onChange={(e) => onChange(e.target.value)} {...rest}>
        {empty !== undefined && <option value="">{empty}</option>}
        {Array.isArray(options) ? options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>) : Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
);

export const Tabs: React.FC<{ items: [string, string][] }> = ({ items }) => {
    const path = usePage().url.split('?')[0];
    return (
        <nav className="flex gap-6 overflow-x-auto border-b ui-b">
            {items.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
                className={`-mb-px whitespace-nowrap border-b-[3px] py-2.5 font-semibold ${path === href ? 'border-[var(--ui-primary)]' : 'border-transparent ui-faint hover:opacity-70'}`}>{label}</Link>)}
        </nav>
    );
};
export const ContentTabs = () => <Tabs items={[['/admin/site/textos', 'Textos'], ['/admin/site/servicos', 'Serviços'], ['/admin/site/videos', 'Vídeos'], ['/admin/site/quem-faz', 'Quem faz'], ['/admin/site/duvidas', 'Dúvidas']]} />;
