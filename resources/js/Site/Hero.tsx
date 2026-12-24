import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { Traco } from './brand';
import { Titulo, ease, reduced } from './kit';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
// miolo do azul do P: o maior círculo que cabe dentro dele, em unidades da logo
const F = { x: 790, y: 915, r: 116 };

/**
 * Abertura: só a logo se desenhando e uma frase.
 * Rolando, a câmera mergulha no azul do P até ele virar a tela inteira.
 * Com as animações do sistema desligadas, o azul entra em fade, sem o zoom.
 */
export const Hero: React.FC<{ content: Record<string, string> }> = ({ content }) => {
    const section = useRef<HTMLElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const copy = useRef<HTMLDivElement>(null);
    const logo = useRef<SVGGElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0, top: 0 });
    const { scrollYProgress: p } = useScroll({ target: section, offset: ['start start', 'end end'] });

    const place = (raw: number) => {
        const { w, h, top } = size;
        if (!w) return;
        const t = reduced() ? 0 : clamp((raw - 0.04) / 0.6);
        const nav = 88;
        const lh = Math.min((top - nav) * 0.86, h * 0.4, ((w - 80) * 1410) / 1593);
        const u = lh / 1410;
        const x0 = (w - 1593 * u) / 2;
        const y0 = nav + (top - nav - lh) / 2;
        const full = (Math.hypot(w, h) / 2 / F.r) * 1.04;
        const s = u * Math.pow(full / u, t * t * (3 - 2 * t));
        const go = clamp(t * 1.5);
        const fx = mix(x0 + F.x * u, w / 2, go);
        const fy = mix(y0 + F.y * u, h / 2, go);
        logo.current?.setAttribute('transform', `translate(${fx - F.x * s} ${fy - F.y * s}) scale(${s})`);
    };

    useLayoutEffect(() => {
        const measure = () => setSize({ w: stage.current!.clientWidth, h: stage.current!.clientHeight, top: copy.current!.offsetTop });
        const ro = new ResizeObserver(measure);
        ro.observe(stage.current!); ro.observe(copy.current!);
        return () => ro.disconnect();
    }, []);
    useLayoutEffect(() => place(p.get()), [size]); // eslint-disable-line
    useMotionValueEvent(p, 'change', place);

    // funções (não faixas) para o framer não trocar pela animação nativa de scroll
    const text = useTransform(p, (v) => 1 - clamp((v - 0.03) / 0.15));
    const textEvents = useTransform(p, (v) => (v > 0.12 ? 'none' : 'auto'));
    const flood = useTransform(p, (v) => (reduced() ? clamp((v - 0.2) / 0.3) : 0));
    const number = useTransform(p, (v) => clamp((v - 0.62) / 0.12));
    const numberY = useTransform(p, (v) => 50 * (1 - clamp((v - 0.62) / 0.16)));

    return (
        <section ref={section} className="relative h-[240svh]">
            <div ref={stage} className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden bg-white">
                <svg className="absolute inset-0 h-full w-full" role="img" aria-label="Logo da Agência LP"><g ref={logo}><Traco /></g></svg>
                <motion.div style={{ opacity: flood }} className="pointer-events-none absolute inset-0 bg-lp" />

                <motion.div ref={copy} style={{ opacity: text, pointerEvents: textEvents }} className="absolute inset-x-0 bottom-[9svh] px-5 text-center">
                    <Titulo as="h1" delay={0.9} className="mx-auto max-w-[15ch] text-[clamp(2.6rem,min(6.2vw,10.5svh),6rem)] !leading-[.98]">{content.hero_title}</Titulo>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.4, ease }}>
                        <p className="mx-auto mt-5 max-w-md text-balance text-lg leading-snug md:max-w-none md:text-xl">{content.hero_text}</p>
                        <a href="/orcamento" className="btn btn-lp mt-7">{content.hero_cta}</a>
                    </motion.div>
                </motion.div>

                <motion.div style={{ opacity: number, y: numberY }} className="pointer-events-none absolute inset-0 grid place-content-center px-5 text-center text-white">
                    <p className="display text-[clamp(4.6rem,19vw,17rem)] !leading-[.9] !tracking-[-.06em]">{content.proof_number}</p>
                    <p className="mx-auto mt-6 max-w-md text-balance text-xl leading-snug md:mt-8 md:max-w-none md:text-2xl">{content.proof_text}</p>
                </motion.div>
            </div>
        </section>
    );
};
