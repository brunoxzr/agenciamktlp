import React, { useEffect, useRef, useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { MarcaProgresso } from '../Site/brand';
import { ease } from '../Site/kit';
import { QuoteResult, Shared } from '../types';

interface Question { title: string; options: string[] }
interface Props { questions: Question[]; service: { id: number; name: string; answer: number } | null; creator: boolean; city: string }

const DRAFT = 'lp_pedido';
const mask = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 13);
    if (d.length > 11) return `+${d.slice(0, 2)} ${d.slice(2, 4)} ${d.slice(4)}`;
    if (d.length < 3) return d;
    const cut = d.length > 10 ? 7 : 6;
    return `(${d.slice(0, 2)}) ${d.slice(2, cut)}${d.length > cut ? `-${d.slice(cut)}` : ''}`;
};

const Field: React.FC<{ label: string; error?: string; children: React.ReactNode }> = ({ label, error, children }) => (
    <label className="block">
        <span className="mb-1.5 block font-bold">{label}</span>
        {children}
        {error && <span role="alert" className="mt-1.5 block font-medium text-[#b3262e]">{error}</span>}
    </label>
);

/** Página branca, uma coisa por vez. A logo do topo vai enchendo e faz o papel da barra de progresso. */
const Frame: React.FC<{ value: number; onBack?: () => void; children: React.ReactNode }> = ({ value, onBack, children }) => (
    <div className="site flex min-h-[100svh] flex-col">
        <header className="wrap flex h-24 shrink-0 items-center justify-between">
            <a href="/" aria-label="Agência LP, voltar ao site"><MarcaProgresso value={value} className="h-11 w-auto" /></a>
            {onBack && <button type="button" onClick={onBack} className="py-2 font-bold hover:text-lp">Voltar</button>}
        </header>
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-16 pt-[7svh] md:pt-[13svh]">{children}</main>
    </div>
);
const H1 = 'text-[clamp(2.5rem,6vw,4.2rem)] !outline-none';

const Privacy: React.FC<{ checked: boolean; onChange: (v: boolean) => void; error?: string }> = ({ checked, onChange, error }) => (
    <div>
        <label className="flex cursor-pointer items-center gap-3 leading-snug">
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-lp" />
            <span>Aceito a <a href="/privacidade" target="_blank" className="underline underline-offset-4">política de privacidade</a></span>
        </label>
        {error && <p role="alert" className="mt-1.5 font-medium text-[#b3262e]">{error}</p>}
    </div>
);

/** Campo-armadilha: pessoas não veem, robôs preenchem. */
const Trap: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
    <div className="absolute -left-[9999px]" aria-hidden><input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} /></div>
);

const Done: React.FC<{ r: QuoteResult }> = ({ r }) => (
    <Frame value={1}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <h1 className={H1}>Chegou, {r.name.split(' ')[0]}.</h1>
            <p className="mt-5 text-xl leading-snug">A gente responde no seu WhatsApp. O número do pedido é <strong>{r.code}</strong>.</p>
            <a href={r.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lp mt-9">Adiantar a conversa</a>
        </motion.div>
    </Frame>
);

const Creator: React.FC = () => {
    const f = useForm({ name: '', phone: '', instagram: '', city: '', privacy: false, website: '' });
    const { flash } = usePage<Shared>().props;
    return (
        <Frame value={[f.data.name, f.data.phone, f.data.instagram, f.data.city].filter(Boolean).length / 5}>
            <h1 className={H1}>Bora fazer parceria?</h1>
            <form noValidate className="mt-9 grid gap-5" onSubmit={(e) => { e.preventDefault(); f.post('/criadores', { preserveScroll: true, onSuccess: () => window.scrollTo(0, 0) }); }}>
                <Trap value={f.data.website} onChange={(v) => f.setData('website', v)} />
                <Field label="Nome" error={f.errors.name}><input className="campo" autoComplete="name" value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
                <Field label="WhatsApp" error={f.errors.phone}><input className="campo" type="tel" autoComplete="tel" value={f.data.phone} onChange={(e) => f.setData('phone', mask(e.target.value))} /></Field>
                <Field label="Instagram" error={f.errors.instagram}><input className="campo" value={f.data.instagram} onChange={(e) => f.setData('instagram', e.target.value)} /></Field>
                <Field label="Cidade" error={f.errors.city}><input className="campo" autoComplete="address-level2" value={f.data.city} onChange={(e) => f.setData('city', e.target.value)} /></Field>
                <Privacy checked={f.data.privacy} onChange={(v) => f.setData('privacy', v)} error={f.errors.privacy} />
                {flash.error && <p role="alert" className="font-medium text-[#b3262e]">{flash.error}</p>}
                <button className="btn btn-lp mt-2 justify-self-start" disabled={f.processing}>{f.processing ? 'Enviando…' : 'Enviar'}</button>
            </form>
        </Frame>
    );
};

export default function Quote({ questions, service, city, creator }: Props) {
    const { flash } = usePage<Shared>().props;
    const total = questions.length;
    const first = service ? 1 : 0; // quem veio de um serviço já respondeu a primeira
    const [draft] = useState<{ step: number; answers: number[] }>(() => {
        if (service) return { step: 1, answers: [service.answer] };
        try {
            const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null');
            if (d && Array.isArray(d.answers) && d.step <= d.answers.length && d.step <= total) return d;
        } catch { /* rascunho inválido */ }
        return { step: 0, answers: [] };
    });
    const [step, setStep] = useState(draft.step);
    const title = useRef<HTMLHeadingElement>(null);
    const f = useForm({ answers: draft.answers, service_id: service?.id ?? null, name: '', phone: '', city, due_at: '', privacy: false, website: '' });
    const errors = f.errors as Record<string, string | undefined>;
    const q = questions[step];

    useEffect(() => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ step, answers: f.data.answers })); } catch { /* sem armazenamento */ } }, [step, f.data.answers]);

    if (flash.result) return <Done r={flash.result} />;
    if (creator) return <Creator />;

    const go = (to: number) => { setStep(to); window.scrollTo(0, 0); setTimeout(() => title.current?.focus({ preventScroll: true }), 320); };
    const pick = (i: number) => {
        const answers = [...f.data.answers];
        answers[step] = i;
        f.setData('answers', answers);
        go(step + 1);
    };
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // campos que sumiram da tela porque a resposta mudou não vão junto
        f.transform((d) => ({ ...d, city: d.answers[1] > 0 ? d.city : '', due_at: d.answers[2] === 2 ? d.due_at : '' }));
        f.post('/orcamento', { preserveScroll: true, onSuccess: (page) => {
            if (!(page.props as unknown as Shared).flash.result) return;
            try { sessionStorage.removeItem(DRAFT); } catch { /* sem armazenamento */ }
            window.scrollTo(0, 0);
        } });
    };

    return (
        <Frame value={step / (total + 1)} onBack={step > first ? () => go(step - 1) : undefined}>
            <p className="sr-only" aria-live="polite">Etapa {step + 1} de {total + 1}</p>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.28, ease }}>
                    {q ? (
                        <>
                            {service && step === first && <p className="mb-3 text-lg font-bold text-lp">{service.name}</p>}
                            <h1 ref={title} tabIndex={-1} className={H1}>{q.title}</h1>
                            <div className="mt-8 border-t-2 border-mist md:mt-10">
                                {q.options.map((o, i) => {
                                    const on = f.data.answers[step] === i;
                                    return (
                                        <button key={o} type="button" onClick={() => pick(i)} aria-pressed={on} className={`group flex w-full items-center justify-between gap-4 border-b-2 border-mist py-5 text-left text-xl font-bold leading-snug transition-colors hover:text-lp md:text-2xl ${on ? 'text-lp' : ''}`}>
                                            <span className="transition-transform duration-300 group-hover:translate-x-2">{o}</span>
                                            <svg viewBox="0 0 24 24" className={`h-6 w-6 shrink-0 transition-opacity ${on ? '' : 'opacity-0 group-hover:opacity-100'}`} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M9 4L17 12L9 20" /></svg>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <form noValidate onSubmit={submit}>
                            <Trap value={f.data.website} onChange={(v) => f.setData('website', v)} />
                            <h1 ref={title} tabIndex={-1} className={H1}>Quem é você?</h1>
                            <div className="mt-9 grid gap-5">
                                <Field label="Nome" error={errors.name}><input className="campo" autoComplete="name" value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} /></Field>
                                <Field label="WhatsApp" error={errors.phone}><input className="campo" type="tel" autoComplete="tel" value={f.data.phone} onChange={(e) => f.setData('phone', mask(e.target.value))} /></Field>
                                {f.data.answers[1] > 0 && <Field label="Cidade" error={errors.city}><input className="campo" autoComplete="address-level2" value={f.data.city} onChange={(e) => f.setData('city', e.target.value)} /></Field>}
                                {f.data.answers[2] === 2 && <Field label="Data" error={errors.due_at}><input className="campo" type="date" value={f.data.due_at} onChange={(e) => f.setData('due_at', e.target.value)} /></Field>}
                                <Privacy checked={f.data.privacy} onChange={(v) => f.setData('privacy', v)} error={errors.privacy} />
                                {Object.keys(errors).some((k) => k.startsWith('answers')) && <p role="alert" className="font-medium text-[#b3262e]">Ficou uma pergunta sem resposta. Volte e confira.</p>}
                                {flash.error && <p role="alert" className="font-medium text-[#b3262e]">{flash.error}</p>}
                                <button className="btn btn-lp mt-2 justify-self-start" disabled={f.processing}>{f.processing ? 'Enviando…' : 'Enviar pedido'}</button>
                            </div>
                        </form>
                    )}
                </motion.div>
            </AnimatePresence>
        </Frame>
    );
}
