import React, { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Drawer, Field, Toggle } from '../../Admin/form';
import { Panel, Select, when } from '../../Admin/ui';
import { Options, Shared } from '../../types';

interface U { id: number; name: string; email: string; role: string; active: boolean; last_login_at: string | null }
interface Props {
    sessions: { ip: string; agent: string; last: string; current: boolean }[]; users: U[] | null; roles: Options;
    logs: { id: number; event: string; email: string; ip: string; user_agent: string; created_at: string; user: { name: string } | null }[] | null;
}
const EVENTS: Record<string, [string, string]> = { entrada: ['Entrou', 'ui-pos'], falha: ['Senha errada', 'ui-neg'], bloqueado: ['Tentou com acesso bloqueado', 'ui-neg'], saida: ['Saiu', ''], senha: ['Trocou a senha', ''] };
const device = (ua = '') => {
    const os = /iPhone|iPad/.test(ua) ? 'iPhone ou iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'Outro aparelho';
    const nav = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'navegador';
    return `${os}, ${nav}`;
};

export default function Security({ sessions, users, roles, logs }: Props) {
    const me = usePage<Shared>().props.auth.user!;
    const pass = useForm({ current_password: '', password: '', password_confirmation: '' });
    const end = useForm({ current_password: '' });
    const u = useForm({ name: '', email: '', role: 'equipe', active: true, password: '' });
    const [editing, setEditing] = useState<U | null>(null);
    const [open, setOpen] = useState(false);
    const start = (x: U | null) => {
        const v = x ? { name: x.name, email: x.email, role: x.role, active: x.active, password: '' } : { name: '', email: '', role: 'equipe', active: true, password: '' };
        setEditing(x); u.setDefaults(v); u.setData(v); u.clearErrors(); setOpen(true);
    };
    const save = () => { const o = { preserveScroll: true, onSuccess: () => setOpen(false) }; if (editing) u.put(`/admin/seguranca/usuarios/${editing.id}`, o); else u.post('/admin/seguranca/usuarios', o); };

    return (
        <AdminLayout title="Acesso e segurança" subtitle="Sua senha, seus aparelhos e quem entra no painel."
            headerAction={users && <button className="ui-btn ui-btn-primary" onClick={() => start(null)}><Plus className="h-4 w-4" />Dar acesso a alguém</button>}>
            <Head title="Acesso e segurança | Agência LP" />
            {users && (
                <Panel flush title="Quem tem acesso">
                    <div className="relative overflow-x-auto"><table className="ui-table"><thead><tr><th>Nome</th><th>Papel</th><th>Situação</th><th>Última entrada</th><th><span className="sr-only">Ações</span></th></tr></thead>
                        <tbody>{users.map((x) => <tr key={x.id}><td><strong className="text-[var(--ui-text)]">{x.name}{x.id === me.id && ' (você)'}</strong><span className="block">{x.email}</span></td><td>{roles[x.role]}</td><td><span className={`ui-badge ${x.active ? 'ui-pos' : 'ui-neg'}`}>{x.active ? 'Liberado' : 'Bloqueado'}</span></td><td>{x.last_login_at ? when(x.last_login_at) : 'Nunca entrou'}</td>
                            <td><span className="flex justify-end"><button className="ui-icon" aria-label={`Editar ${x.name}`} onClick={() => start(x)}><Edit3 className="h-4 w-4" /></button>{x.id !== me.id && <button className="ui-icon" aria-label={`Remover ${x.name}`} onClick={() => confirm(`Remover o acesso de ${x.name}? O histórico das comandas continua.`) && router.delete(`/admin/seguranca/usuarios/${x.id}`, { preserveScroll: true })}><Trash2 className="h-4 w-4" /></button>}</span></td></tr>)}</tbody></table></div>
                </Panel>
            )}
            <div className="grid items-start gap-5 lg:grid-cols-2">
                <Panel title="Trocar minha senha">
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); pass.put('/admin/seguranca/senha', { preserveScroll: true, onSuccess: () => pass.reset() }); }}>
                        <input type="hidden" autoComplete="username" value={me.email} readOnly />
                        <Field label="Senha atual" error={pass.errors.current_password}><input type="password" autoComplete="current-password" className="ui-input" value={pass.data.current_password} onChange={(e) => pass.setData('current_password', e.target.value)} /></Field>
                        <Field label="Senha nova" hint="Pelo menos 10 caracteres. Uma frase curta funciona bem." error={pass.errors.password}><input type="password" autoComplete="new-password" className="ui-input" value={pass.data.password} onChange={(e) => pass.setData('password', e.target.value)} /></Field>
                        <Field label="Repita a senha nova"><input type="password" autoComplete="new-password" className="ui-input" value={pass.data.password_confirmation} onChange={(e) => pass.setData('password_confirmation', e.target.value)} /></Field>
                        <button className="ui-btn ui-btn-primary" disabled={pass.processing}>Trocar senha</button>
                    </form>
                </Panel>
                <Panel title="Onde estou conectado">
                    <ul className="ui-divide">{sessions.map((s, i) => <li key={i} className="flex justify-between gap-4 py-2.5"><span><strong className="block">{device(s.agent)}</strong><span className="ui-soft">{s.ip}</span></span><span className={s.current ? 'font-semibold ui-pos' : 'ui-faint'}>{s.current ? 'Este aparelho' : when(s.last)}</span></li>)}</ul>
                    {sessions.length > 1 && <form className="mt-3 border-t ui-b pt-4" onSubmit={(e) => { e.preventDefault(); end.delete('/admin/seguranca/sessoes', { preserveScroll: true, onSuccess: () => end.reset() }); }}>
                        <Field label="Sua senha, pra confirmar" error={end.errors.current_password}><input type="password" autoComplete="current-password" className="ui-input" value={end.data.current_password} onChange={(e) => end.setData('current_password', e.target.value)} /></Field>
                        <button className="ui-btn ui-btn-danger mt-3" disabled={end.processing}>Desconectar os outros</button></form>}
                </Panel>
            </div>
            {logs && <Panel flush title="Últimos acessos"><div className="relative max-h-96 overflow-auto"><table className="ui-table"><thead><tr><th>Quando</th><th>O que</th><th>Quem</th><th>De onde</th></tr></thead>
                <tbody>{logs.map((l) => <tr key={l.id}><td className="whitespace-nowrap">{when(l.created_at)}</td><td className={`font-medium ${EVENTS[l.event]?.[1]}`}>{EVENTS[l.event]?.[0] ?? l.event}</td><td>{l.user?.name ?? l.email}</td><td>{device(l.user_agent)}<span className="block text-[13px] ui-faint">{l.ip}</span></td></tr>)}</tbody></table></div></Panel>}
            <Drawer open={open} title={editing ? 'Editar acesso' : 'Dar acesso a alguém'} onClose={() => setOpen(false)} onSubmit={save} dirty={u.isDirty} processing={u.processing} errors={u.errors}>
                <Field label="Nome" required><input className="ui-input" value={u.data.name} onChange={(e) => u.setData('name', e.target.value)} /></Field>
                <Field label="E-mail" required error={u.errors.email}><input type="email" autoComplete="off" className="ui-input" value={u.data.email} onChange={(e) => u.setData('email', e.target.value)} /></Field>
                <Field label="Papel" hint="Equipe usa comandas, agenda, clientes e conteúdo. Só administrador mexe em acessos e configurações."><Select value={u.data.role} onChange={(v) => u.setData('role', v)} options={roles} /></Field>
                <Field label={editing ? 'Senha nova' : 'Senha'} required={!editing} hint={editing ? 'Deixe vazio pra manter a atual.' : 'Pelo menos 10 caracteres.'} error={u.errors.password}><input type="password" autoComplete="new-password" className="ui-input" value={u.data.password} onChange={(e) => u.setData('password', e.target.value)} /></Field>
                <Toggle label="Acesso liberado" hint="Desligar bloqueia na hora, sem apagar a pessoa." checked={u.data.active} onChange={(v) => u.setData('active', v)} />
            </Drawer>
        </AdminLayout>
    );
}
