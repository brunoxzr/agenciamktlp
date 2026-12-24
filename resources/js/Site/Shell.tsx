import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Assinatura } from './brand';
import { Reveal, Titulo, ease, goTo, useCompany, wa } from './kit';

const NAV = [['videos', 'Vídeos'], ['servicos', 'Serviços'], ['duvidas', 'Dúvidas']];

/** Some ao descer e volta ao subir. Na home a marca só entra depois da logo gigante. */
export const Nav: React.FC<{ home?: boolean }> = ({ home }) => {
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);
    const [solid, setSolid] = useState(false);
    useEffect(() => {
        let last = window.scrollY;
        const on = () => {
            const y = window.scrollY;
            setSolid(y > 40);
            if (Math.abs(y - last) > 6 || y < 40) { setHidden(y > last && y > 40); last = y; }
        };
        const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        on();
        window.addEventListener('scroll', on, { passive: true });
        window.addEventListener('keydown', esc);
        return () => { window.removeEventListener('scroll', on); window.removeEventListener('keydown', esc); };
    }, []);
    const go = (id: string) => { setOpen(false); goTo(id); };

    return (
        <header className={`fixed inset-x-0 top-0 z-50 bg-white transition-transform duration-500 focus-within:translate-y-0 ${hidden && !open ? '-translate-y-full' : ''}`}>
            <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
                <a href="/" aria-label="Agência LP, início" className={`transition-opacity duration-500 ${home && !solid && !open ? 'pointer-events-none opacity-0' : ''}`}><Assinatura /></a>
                <nav className="hidden items-center gap-7 lg:flex">
                    {NAV.map(([id, label]) => <button key={id} onClick={() => go(id)} className="py-2 text-[15px] font-medium transition-colors hover:text-lp">{label}</button>)}
                </nav>
                <div className="flex items-center gap-2">
                    <a href="/orcamento" className={`btn btn-lp !min-h-11 !py-2 text-[15px] ${home && !solid && !open ? 'pointer-events-none opacity-0' : ''}`}><span className="hidden sm:inline">Pedir orçamento</span><span className="sm:hidden">Orçamento</span></a>
                    <button onClick={() => setOpen(!open)} aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} className="relative -mr-2 h-11 w-11 lg:hidden">
                        <span className={`absolute left-2.5 h-[3px] w-6 bg-ink transition-all ${open ? 'top-5 rotate-45' : 'top-4'}`} />
                        <span className={`absolute left-2.5 h-[3px] bg-ink transition-all ${open ? 'top-5 w-6 -rotate-45' : 'top-6 w-4'}`} />
                    </button>
                </div>
            </div>
            <AnimatePresence>
                {open && (
                    <motion.nav initial={{ height: 0 }} animate={{ height: 'calc(100svh - 4.5rem)' }} exit={{ height: 0 }} transition={{ duration: 0.45, ease }} className="overflow-hidden bg-white lg:hidden">
                        <div className="wrap flex flex-col pt-4">
                            {NAV.map(([id, label]) => <button key={id} onClick={() => go(id)} className="display border-b-2 border-mist py-5 text-left text-3xl">{label}</button>)}
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </header>
    );
};

/** Links de quem fez o site (KayTech), não da agência. */
const DEV = [['Instagram', 'https://www.instagram.com/brunoyudikay/'], ['LinkedIn', 'https://www.linkedin.com/in/bruno-yudi-kay/'], ['GitHub', 'https://github.com/brunoxzr']];

export const Footer: React.FC<{ title?: string }> = ({ title }) => {
    const c = useCompany();
    return (
        <footer id="contato" className="bg-lp text-white">
            {title && (
                <div className="wrap py-28 text-center md:py-44">
                    <Titulo className="mx-auto max-w-[13ch] text-[clamp(2.9rem,8vw,7rem)] !leading-[.95]">{title}</Titulo>
                    <Reveal delay={0.25} className="mt-10 flex flex-col items-center gap-4">
                        <a href="/orcamento" className="btn btn-white">Pedir orçamento</a>
                        <a href={wa(c.whatsapp, 'Olá! Vim pelo site da Agência LP e quero conversar sobre um vídeo.')} target="_blank" rel="noopener noreferrer" className="py-2 font-bold underline decoration-2 underline-offset-[6px]">ou chama no WhatsApp</a>
                    </Reveal>
                </div>
            )}
            <div className="bg-ink">
                <div className="wrap flex flex-col gap-x-8 gap-y-3 py-8 text-[15px] text-white/80 md:flex-row md:items-center">
                    <span className="text-white"><Assinatura light /></span>
                    <span className="md:mr-auto">{c.city}{c.document && ` · ${c.document}`}</span>
                    {c.instagram && <a className="hover:text-white" href={`https://instagram.com/${c.instagram}`} target="_blank" rel="noopener noreferrer">@{c.instagram}</a>}
                    {c.email && <a className="hover:text-white" href={`mailto:${c.email}`}>{c.email}</a>}
                    <a className="hover:text-white" href="/orcamento?perfil=criador">Sou criador</a>
                    <a className="hover:text-white" href="/privacidade">Privacidade</a>
                </div>
                <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 pb-8 text-[15px] text-white/80">
                    <span className="w-full md:mr-auto md:w-auto">Desenvolvido pela <a className="font-bold text-white hover:underline" href="https://kaytech.com.br" target="_blank" rel="noopener">KayTech</a></span>
                    {DEV.map(([label, href]) => <a key={label} className="hover:text-white" href={href} target="_blank" rel="noopener" aria-label={`${label} de quem desenvolveu o site`}>{label}</a>)}
                </div>
            </div>
        </footer>
    );
};
