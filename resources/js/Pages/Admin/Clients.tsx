import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { AdminLayout } from '../../Admin/AdminLayout';
import { Drawer, Field } from '../../Admin/form';
import { Empty, Panel, Select, brl, phone, when } from '../../Admin/ui';
import { Client, Options } from '../../types';

type Row = Client & { orders_count: number; delivered_cents: number | null; orders_max_created_at: string | null };
interface Props { clients: Row[]; types: Options; stages: Options }

export const blankClient = { name: '', business: '', phone: '', email: '', instagram: '', city: '', type: 'cliente', stage: 'lead', about: '' };
export const ClientFields: React.FC<{ f: any; types: Options; stages: Options }> = ({ f, types, stages }) => {
    const input = (k: string, label: string, type = 'text', required = false) => <Field label={label} required={required} error={f.errors[k]}><input type={type} className="ui-input" value={f.data[k]} onChange={(e) => f.setData(k, e.target.value)} /></Field>;
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                {input('name', 'Nome', 'text', true)}{input('business', 'Negócio')}{input('phone', 'WhatsApp', 'tel')}{input('email', 'E-mail', 'email')}{input('instagram', 'Instagram')}{input('city', 'Cidade')}
                <Field label="Tipo"><Select value={f.data.type} onChange={(v) => f.setData('type', v)} options={types} /></Field>
                <Field label="Relacionamento"><Select value={f.data.stage} onChange={(v) => f.setData('stage', v)} options={stages} /></Field>
            </div>
            <Field label="Sobre"><textarea rows={3} className="ui-input" value={f.data.about} onChange={(e) => f.setData('about', e.target.value)} /></Field>
        </>
    );
};

export default function Clients({ clients, types, stages }: Props) {
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [stage, setStage] = useState('');
    const [open, setOpen] = useState(false);
    const f = useForm(blankClient);
    const t = search.trim().toLowerCase();
    const rows = clients.filter((c) => (!type || c.type === type) && (!stage || c.stage === stage) && (!t || `${c.name} ${c.business ?? ''} ${c.phone ?? ''} ${c.instagram ?? ''} ${c.city ?? ''}`.toLowerCase().includes(t)));
    return (
        <AdminLayout title="Clientes" subtitle="Quem pede orçamento no site entra aqui sozinho."
            headerAction={<button className="ui-btn ui-btn-primary" onClick={() => { f.reset(); f.clearErrors(); setOpen(true); }}><Plus className="h-4 w-4" />Cadastrar cliente</button>}>
            <Head title="Clientes | Agência LP" />
            <div className="flex flex-wrap gap-3">
                <div className="relative w-full sm:w-80"><Search className="pointer-events-none absolute left-3 top-[11px] h-4 w-4 ui-faint" /><input className="ui-input !pl-9" aria-label="Buscar cliente" placeholder="Nome, negócio, cidade ou número" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
                <div className="w-52"><Select aria-label="Tipo" value={type} onChange={setType} options={types} empty="Clientes e criadores" /></div>
                <div className="w-44"><Select aria-label="Relacionamento" value={stage} onChange={setStage} options={stages} empty="Qualquer relação" /></div>
            </div>
            <Panel flush>
                {rows.length ? <div className="overflow-x-auto"><table className="ui-table"><thead><tr><th>Cliente</th><th>WhatsApp</th><th>Relacionamento</th><th>Comandas</th><th>Já entregue</th><th>Último pedido</th></tr></thead>
                    <tbody>{rows.map((c) => <tr key={c.id}>
                        <td><Link href={`/admin/clientes/${c.id}`} className="font-semibold ui-lp">{c.name}</Link><span className="block">{[c.business, c.city, c.type === 'criador' && 'Criador'].filter(Boolean).join(' · ')}</span></td>
                        <td className="whitespace-nowrap">{phone(c.phone)}</td><td><span className="ui-badge">{stages[c.stage]}</span></td><td className="tabular-nums">{c.orders_count}</td><td className="tabular-nums">{brl(c.delivered_cents)}</td>
                        <td>{c.orders_max_created_at ? new Date(c.orders_max_created_at.replace(' ', 'T')).toLocaleDateString('pt-BR') : 'Nenhum'}</td>
                    </tr>)}</tbody></table></div> : <div className="px-5"><Empty>{clients.length ? 'Ninguém com esse filtro.' : 'Nenhum cliente ainda. O primeiro pedido do site aparece aqui.'}</Empty></div>}
            </Panel>
            <Drawer open={open} title="Cadastrar cliente" onClose={() => setOpen(false)} onSubmit={() => f.post('/admin/clientes')} dirty={f.isDirty} processing={f.processing} errors={f.errors}><ClientFields {...{ f, types, stages }} /></Drawer>
        </AdminLayout>
    );
}
