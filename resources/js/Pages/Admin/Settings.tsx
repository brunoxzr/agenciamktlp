import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Download } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Field, TagInput } from '../../Admin/form';
import { Panel, phone } from '../../Admin/ui';
import { Company } from '../../types';

export default function Settings({ settings, mailReady }: { settings: Company; mailReady: boolean }) {
    const f = useForm({ ...settings, whatsapp: phone(settings.whatsapp), notify_email: settings.notify_email ?? '', deadline_alert_days: String(settings.deadline_alert_days ?? 3) });
    const errors = f.errors as Record<string, string>;
    const input = (k: 'name' | 'whatsapp' | 'email' | 'instagram' | 'city' | 'document' | 'notify_email' | 'deadline_alert_days', label: string, hint?: string, type = 'text') =>
        <Field label={label} hint={hint} error={errors[k]}><input type={type} className="ui-input" value={f.data[k]} onChange={(e) => f.setData(k, e.target.value)} /></Field>;
    return (
        <AdminLayout title="Configurações" subtitle="Dados da agência usados no site inteiro." headerAction={<a href="/admin/configuracoes/comandas.csv" className="ui-btn ui-btn-ghost"><Download className="h-4 w-4" />Baixar comandas (Excel)</a>}>
            <Head title="Configurações | Agência LP" />
            <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); f.put('/admin/configuracoes', { preserveScroll: true, onSuccess: () => f.setDefaults() }); }}>
                <Panel title="Agência"><div className="grid gap-4 md:grid-cols-2">{input('name', 'Nome')}{input('document', 'CNPJ', 'Aparece no rodapé, se preenchido.')}{input('city', 'Cidade')}</div></Panel>
                <Panel title="Contato"><div className="grid gap-4 md:grid-cols-2">{input('whatsapp', 'WhatsApp', 'Todos os botões do site levam pra este número.', 'tel')}{input('instagram', 'Instagram', 'Só o usuário, sem link.')}{input('email', 'E-mail público', undefined, 'email')}</div></Panel>
                <Panel title="Onde atende">
                    <TagInput value={f.data.region} onChange={(v) => f.setData('region', v)} placeholder="Digite a cidade e aperte Enter" />
                    <p className={`mt-1.5 text-[12px] ${errors.region ? 'ui-neg' : 'ui-faint'}`}>{errors.region ?? 'As cidades que o Google mostra na sua busca.'}</p>
                </Panel>
                <Panel title="Avisos"><div className="grid gap-4 md:grid-cols-2">
                    {input('notify_email', 'E-mail que recebe comanda nova', mailReady ? 'Deixe vazio pra não receber.' : 'O envio de e-mail ainda não está ligado no servidor (SMTP no .env).', 'email')}
                    {input('deadline_alert_days', 'Avisar prazo com quantos dias de antecedência', 'Vale pra visão geral.', 'number')}
                </div></Panel>
                <div className="flex justify-end"><button className="ui-btn ui-btn-primary" disabled={f.processing || !f.isDirty}>Salvar configurações</button></div>
            </form>
        </AdminLayout>
    );
}
