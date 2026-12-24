import React from 'react';
import { motion } from 'framer-motion';
import { Faq, Person, Service, Work } from '../types';
import { Hero } from '../Site/Hero';
import { Videos } from '../Site/Videos';
import { Services } from '../Site/Services';
import { Footer, Nav } from '../Site/Shell';
import { Reveal, Titulo, ease, useSmoothScroll } from '../Site/kit';

interface Props { content: Record<string, string>; services: Service[]; works: Work[]; faqs: Faq[]; people: Person[] }

const Quem: React.FC<{ title: string; people: Person[] }> = ({ title, people }) => (
    <section id="quem-faz" className="overflow-hidden pb-24 md:pb-40">
        <div className="wrap">
            <Titulo>{title}</Titulo>
            <div className="mt-10 space-y-16 md:mt-16">
                {people.map((p, i) => (
                    <motion.a key={p.id} initial="off" whileInView="on" viewport={{ once: true, amount: 0.2 }} href={`/quem-faz/${p.slug}`} className="group grid gap-7 md:grid-cols-2 md:items-end md:gap-14">
                        <motion.div variants={{ off: { clipPath: 'inset(0 100% 0 0)' }, on: { clipPath: 'inset(0 0% 0 0)' } }} transition={{ duration: 1, ease }}
                                    className={`aspect-[4/5] max-h-[38rem] w-full overflow-hidden rounded-l-[4px] rounded-r-[6rem] bg-lp md:rounded-r-[12rem] ${i % 2 ? 'md:order-2' : ''}`}>
                            {p.photo && <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />}
                        </motion.div>
                        <Reveal delay={0.15}>
                            <p className="text-2xl font-medium leading-snug md:text-[2rem]">{p.headline}</p>
                            <h3 className="mt-8 text-4xl md:text-6xl">{p.name}</h3>
                            <p className="mt-2 text-lg">{p.role}</p>
                            <span className="btn btn-ink mt-7">Conhecer a história</span>
                        </Reveal>
                    </motion.a>
                ))}
            </div>
        </div>
    </section>
);

const Duvidas: React.FC<{ title: string; faqs: Faq[] }> = ({ title, faqs }) => (
    <section id="duvidas" className="pb-24 md:pb-40">
        <div className="mx-auto max-w-3xl px-5">
            <Titulo className="titulo text-center">{title}</Titulo>
            <Reveal className="mt-10 md:mt-14">
                {faqs.map((f) => (
                    <details key={f.id} name="faq" className="group border-b-2 border-mist">
                        <summary className="flex list-none items-center justify-between gap-6 py-5 text-lg font-bold leading-snug hover:text-lp md:py-6 md:text-xl [&::-webkit-details-marker]:hidden">
                            {f.question}
                            <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-45" stroke="currentColor" strokeWidth="2.6" aria-hidden><path d="M10 2V18M2 10H18" /></svg>
                        </summary>
                        <p className="whitespace-pre-line pb-6 pr-8">{f.answer}</p>
                    </details>
                ))}
            </Reveal>
        </div>
    </section>
);

/** Uma ideia por tela. Antes de somar uma seção aqui, veja se ela não cabe numa resposta das dúvidas. */
export default function Home({ content, services, works, faqs, people }: Props) {
    useSmoothScroll();
    return (
        <div className="site">
            <Nav home />
            <main>
                <Hero content={content} />
                {works.length > 0 && <Videos works={works} title={content.wall_title} reel={content.reel_video} />}
                <Services services={services} title={content.services_title} />
                {people.length > 0 && <Quem title={content.people_title} people={people} />}
                {faqs.length > 0 && <Duvidas title={content.faq_title} faqs={faqs} />}
            </main>
            <Footer title={content.footer_title} />
        </div>
    );
}
