import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { AlertCircle, CalendarDays, CheckCircle2, Clapperboard, ClipboardList, ExternalLink, LayoutDashboard, LogOut, Menu, Moon, PanelLeft, Settings, ShieldCheck, Sun, UserStar, Users, X } from 'lucide-react';
import { AdminThemeProvider, useAdminTheme } from './theme';
import { Marca } from '../Site/brand';
import { Shared } from '../types';

const NAV = [
    { href: '/admin', label: 'Visão geral', icon: LayoutDashboard },
    { href: '/admin/comandas', label: 'Comandas', icon: ClipboardList },
    { href: '/admin/agenda', label: 'Agenda e prazos', icon: CalendarDays },
    { href: '/admin/clientes', label: 'Clientes', icon: Users },
    { href: '/admin/site/quem-faz', label: 'Quem faz a LP', icon: UserStar },
    { href: '/admin/site/textos', match: '/admin/site', label: 'Conteúdo do site', icon: Clapperboard },
    { href: '/admin/seguranca', label: 'Acesso e segurança', icon: ShieldCheck },
    { href: '/admin/configuracoes', label: 'Configurações', icon: Settings, admin: true },
];

const Toast: React.FC = () => {
    const { flash, errors } = usePage<Shared>().props;
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
    useEffect(() => {
        const bad = Object.values((errors ?? {}) as Record<string, string>);
        if (bad.length) setMsg({ ok: false, text: bad.slice(0, 2).join(' ') });
        else if (flash.error) setMsg({ ok: false, text: flash.error });
        else if (flash.success) setMsg({ ok: true, text: flash.success });
    }, [flash, errors]);
    useEffect(() => {
        if (!msg) return;
        const t = setTimeout(() => setMsg(null), msg.ok ? 3500 : 8000);
        return () => clearTimeout(t);
    }, [msg]);
    if (!msg) return null;
    const Icon = msg.ok ? CheckCircle2 : AlertCircle;
    return (
        <div role="status" className="ui-surface fixed bottom-5 left-1/2 z-[80] flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-lg border ui-b px-4 py-3 shadow-xl">
            <Icon className={`h-4 w-4 shrink-0 ${msg.ok ? 'ui-pos' : 'ui-neg'}`} />{msg.text}
            <button onClick={() => setMsg(null)} aria-label="Dispensar aviso" className="ui-faint"><X className="h-4 w-4" /></button>
        </div>
    );
};

interface Props { title: React.ReactNode; subtitle?: React.ReactNode; headerAction?: React.ReactNode; wide?: boolean; children: React.ReactNode }

const Inner: React.FC<Props> = ({ title, subtitle, headerAction, wide, children }) => {
    const { url, props } = usePage<Shared>();
    const { theme, toggleTheme, sidebarCollapsed, toggleSidebar } = useAdminTheme();
    const [open, setOpen] = useState(false);
    useEffect(() => setOpen(false), [url]);
    const path = url.split('?')[0];
    const mini = sidebarCollapsed && !open;
    const user = props.auth.user;
    const row = `flex min-h-10 w-full items-center gap-3 rounded px-3 text-left font-medium transition-colors ${mini ? 'justify-center' : ''}`;

    return (
        <div className="ui-root">
            {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
            <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink text-white transition-transform md:translate-x-0 ${open ? '' : '-translate-x-full'} ${mini ? 'md:w-16' : 'md:w-60'}`}>
                <div className={`flex h-16 items-center ${mini ? 'justify-center' : 'justify-between px-5'}`}>
                    {!mini && <a href="/admin" className="flex items-center gap-3"><Marca className="h-7 w-auto" ink="#fff" blue="#5d8dff" /><span className="display text-base font-extrabold">Agência LP</span></a>}
                    <button onClick={toggleSidebar} aria-label={mini ? 'Abrir menu' : 'Recolher menu'} className="hidden h-9 w-9 place-items-center rounded text-white/70 hover:bg-white/10 md:grid"><PanelLeft className="h-4 w-4" /></button>
                    <button onClick={() => setOpen(false)} aria-label="Fechar menu" className="md:hidden"><X className="h-5 w-5" /></button>
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
                    {NAV.filter((n) => !n.admin || user?.role === 'admin').map((n) => {
                        const on = n.href === '/admin' ? path === n.href : path.startsWith(n.match ?? n.href) && !(n.match && path === '/admin/site/quem-faz');
                        return (
                            <Link key={n.href} href={n.href} title={mini ? n.label : undefined} aria-label={n.label} aria-current={on ? 'page' : undefined}
                                  className={`${row} ${on ? 'bowl bg-lp text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}>
                                <n.icon className="h-[18px] w-[18px] shrink-0" />{!mini && <span className="flex-1">{n.label}</span>}
                                {!mini && n.href === '/admin/comandas' && props.newOrders > 0 && <span className="rounded-full bg-white px-2 text-[12px] font-bold text-lp" title="Comandas novas">{props.newOrders}</span>}
                            </Link>
                        );
                    })}
                </nav>
                <div className="space-y-0.5 border-t border-white/15 p-3 text-white/75">
                    {!mini && <p className="truncate px-3 pb-2 pt-1 text-white">{user?.name}</p>}
                    <a href="/" target="_blank" rel="noreferrer" aria-label="Ver site" className={`${row} hover:bg-white/10`}><ExternalLink className="h-4 w-4 shrink-0" />{!mini && 'Ver site'}</a>
                    <button onClick={toggleTheme} aria-label="Trocar tema" className={`${row} hover:bg-white/10`}>{theme === 'dark' ? <Sun className="h-4 w-4 shrink-0" /> : <Moon className="h-4 w-4 shrink-0" />}{!mini && (theme === 'dark' ? 'Tema claro' : 'Tema escuro')}</button>
                    <Link href="/admin/sair" method="post" as="button" aria-label="Sair" className={`${row} hover:bg-white/10`}><LogOut className="h-4 w-4 shrink-0" />{!mini && 'Sair'}</Link>
                </div>
            </aside>

            <main className={`min-h-screen transition-[padding] ${sidebarCollapsed ? 'md:pl-16' : 'md:pl-60'}`}>
                <div className="flex items-center gap-3 bg-ink px-4 py-3 text-white md:hidden">
                    <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="grid h-9 w-9 place-items-center"><Menu className="h-5 w-5" /></button>
                    <Marca className="h-6 w-auto" ink="#fff" blue="#5d8dff" />
                </div>
                <div className={`mx-auto px-4 py-6 sm:px-8 sm:py-8 ${wide ? 'max-w-[110rem]' : 'max-w-6xl'}`}>
                    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0"><h1 className="text-[1.75rem] font-extrabold leading-9">{title}</h1>{subtitle && <p className="mt-1 ui-soft">{subtitle}</p>}</div>
                        {headerAction}
                    </div>
                    <div className="space-y-5">{children}</div>
                </div>
            </main>
            <Toast />
        </div>
    );
};

export const AdminLayout: React.FC<Props> = (props) => <AdminThemeProvider><Inner {...props} /></AdminThemeProvider>;
