import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Service } from '../types';
import { Titulo, ease } from './kit';

const ACTS = [
    { key: 'captacao', verb: 'Grava', text: 'A gente vai até a sua loja.' },
    { key: 'edicao', verb: 'Edita', text: 'Corte, legenda e música.' },
    { key: 'divulgacao', verb: 'Espalha', text: 'Gente da região mostra pra região.' },
] as const;

/** Três palavras. Quem quiser detalhe toca e abre a lista daquela etapa. */
export const Services: React.FC<{ services: Service[]; title: string }> = ({ services, title }) => {
    const [open, setOpen] = useState<string | null>(null);
    return (
        <section id="servicos" className="pb-24 md:pb-40">
            <div className="wrap">
                <Titulo>{title}</Titulo>
                <div className="mt-10 md:mt-16">
                    {ACTS.map((a, i) => {
                        const on = open === a.key;
                        const list = services.filter((s) => s.track === a.key);
                        return (
                            <motion.div key={a.key} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay: i * 0.08, ease }} className="border-t-2 border-mist last:border-b-2">
                                <button onClick={() => setOpen(on ? null : a.key)} aria-expanded={on} className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 py-6 text-left md:grid-cols-[1.2fr_1fr_auto] md:py-8">
                                    <span className={`display text-[clamp(3.2rem,9vw,8rem)] transition-[color,translate] duration-500 group-hover:text-lp md:group-hover:translate-x-4 ${on ? 'text-lp' : ''}`}>{a.verb}</span>
                                    <span className="col-start-1 mt-2 text-lg leading-snug md:col-start-2 md:mt-0 md:text-xl">{a.text}</span>
                                    <svg viewBox="0 0 20 20" className={`col-start-2 row-start-1 h-7 w-7 transition-transform duration-500 md:col-start-3 ${on ? 'rotate-45' : ''}`} stroke="currentColor" strokeWidth="2.6" aria-hidden><path d="M10 2V18M2 10H18" /></svg>
                                </button>
                                <motion.div initial={false} animate={{ height: on ? 'auto' : 0 }} transition={{ duration: 0.5, ease }} className="overflow-hidden" inert={!on}>
                                    <ul className="grid gap-x-10 gap-y-6 pb-10 pt-1 sm:grid-cols-2 lg:grid-cols-4">
                                        {list.map((s) => <li key={s.id}><a href={`/orcamento?servico=${s.id}`} className="block leading-snug hover:text-lp"><strong className="block text-xl">{s.name}</strong><span className="mt-1 block">{s.summary}</span></a></li>)}
                                    </ul>
                                </motion.div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
