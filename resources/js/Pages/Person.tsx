import React, { useRef } from 'react';
import { MotionValue, motion, useScroll, useTransform } from 'framer-motion';
import { Person as P, Work } from '../types';
import { Footer, Nav } from '../Site/Shell';
import { Loop, Reveal, Titulo, ease, useSmoothScroll } from '../Site/kit';

const Word: React.FC<{ p: MotionValue<number>; at: number; children: string }> = ({ p, at, children }) => {
    const opacity = useTransform(p, (v) => 0.18 + 0.82 * Math.min(1, Math.max(0, (v - at) * 14)));
    return <motion.span style={{ opacity }}>{children} </motion.span>;
};
/** Primeiro parágrafo grande, acendendo palavra por palavra com a rolagem. */
const Lead: React.FC<{ text: string }> = ({ text }) => {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
    const words = text.split(/\s+/);
    return <p ref={ref} className="display text-[clamp(1.7rem,4vw,3.4rem)] !font-bold !leading-[1.14]">{words.map((w, i) => <Word key={i} p={scrollYProgress} at={(i / words.length) * 0.92}>{w}</Word>)}</p>;
};

export default function Person({ person, works }: { person: P; works: Work[] }) {
    useSmoothScroll();
    const hero = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
    const photoY = useTransform(scrollYProgress, (v) => v * 90);
    const nameX = useTransform(scrollYProgress, (v) => v * -140);
    const [lead, ...rest] = person.bio.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    const insta = person.instagram?.replace(/^@/, '');

    return (
        <div className="site">
            <Nav />
            <main>
                <section ref={hero} className="relative overflow-hidden bg-lp pt-[4.5rem] text-white">
                    <div className="wrap relative grid gap-8 pt-8 md:min-h-[calc(100svh-4.5rem)] md:grid-cols-[1.15fr_1fr] md:gap-12 md:pt-0">
                        <motion.div style={{ x: nameX }} className="order-2 flex flex-col justify-end pb-12 md:order-1 md:pb-16">
                            {!person.active && <p className="mb-6 w-fit bg-ink px-3 py-1.5 font-bold">Prévia: esta página ainda não foi publicada</p>}
                            <Titulo as="h1" delay={0.2} className="text-[clamp(3rem,8vw,7.4rem)] !leading-[.9]">{person.name}</Titulo>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7, ease }}>
                                <p className="mt-5 text-xl font-bold">{person.role}</p>
                                <p className="mt-2 max-w-lg text-xl leading-snug md:text-2xl">{person.headline}</p>
                                <div className="mt-8 flex flex-wrap gap-3"><a href="/orcamento" className="btn btn-white">Fazer um vídeo comigo</a>{insta && <a href={`https://instagram.com/${insta}`} target="_blank" rel="noopener noreferrer" className="btn btn-ink">@{insta}</a>}</div>
                            </motion.div>
                        </motion.div>
                        <motion.div initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} transition={{ duration: 1.1, delay: 0.15, ease }} className="order-1 aspect-[4/5] overflow-hidden rounded-l-[4px] rounded-r-[6rem] bg-ink md:order-2 md:my-10 md:aspect-auto md:rounded-r-[14rem]">
                            {person.photo && <motion.img style={{ y: photoY, scale: 1.08 }} src={person.photo} alt={person.name} className="h-full w-full object-cover object-top" />}
                        </motion.div>
                    </div>
                </section>

                <section className="wrap py-20 md:py-36">
                    <Lead text={lead ?? ''} />
                    {rest.length > 0 && <div className="mt-12 grid gap-6 text-lg md:mt-16 md:grid-cols-2 md:gap-12 md:text-xl">{rest.map((t, i) => <Reveal key={i} delay={(i % 2) * 0.1}><p className="whitespace-pre-line">{t}</p></Reveal>)}</div>}
                    {!!person.skills?.length && <ul className="mt-12 flex flex-wrap gap-2.5">{person.skills.map((s, i) => <motion.li key={s} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5, ease }} className="bowl bg-mist px-4 py-2.5 pr-6 text-lg font-bold">{s}</motion.li>)}</ul>}
                </section>

                {!!person.milestones?.length && (
                    <section className="bg-ink py-20 text-white md:py-32">
                        <div className="wrap">
                            <Titulo>Como chegou até aqui</Titulo>
                            <ol className="mt-10 md:mt-16">{person.milestones.map((m, i) => (
                                <li key={i}><Reveal className="grid gap-x-10 gap-y-1 border-t-2 border-white/20 py-6 md:grid-cols-[13rem_1fr] md:items-baseline md:py-8">
                                    <span className="display text-4xl text-[#8fb1ff] md:text-6xl">{m.year}</span>
                                    <div><h3 className="text-2xl md:text-3xl">{m.title}</h3>{m.text && <p className="mt-2 max-w-xl text-lg leading-snug text-white/85">{m.text}</p>}</div>
                                </Reveal></li>))}</ol>
                        </div>
                    </section>
                )}

                {works.length > 0 && (
                    <section className="overflow-hidden py-20 md:py-32">
                        <div className="wrap"><Titulo>O que a gente já gravou</Titulo></div>
                        <div className="wrap mt-10 flex snap-x scroll-px-5 gap-3 overflow-x-auto pb-4 md:scroll-px-10 md:mt-14 md:gap-4" data-lenis-prevent-touch>
                            {works.map((w, i) => <motion.figure key={w.id} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: Math.min(i, 5) * 0.08, duration: 0.7, ease }} className="w-44 shrink-0 snap-start md:w-60"><Loop src={w.video} poster={w.poster} className="aspect-[9/16] w-full rounded-l-[4px] rounded-r-[2.5rem] object-cover" /><figcaption className="mt-3 font-bold leading-snug">{w.title}</figcaption></motion.figure>)}
                        </div>
                    </section>
                )}
            </main>
            <Footer title="Bora gravar o seu?" />
        </div>
    );
}
