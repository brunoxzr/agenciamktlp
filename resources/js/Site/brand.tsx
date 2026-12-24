import React, { useId } from 'react';
import { motion } from 'framer-motion';

/** Geometria da logo LP, medida no arquivo original. */
const BOX = '0 0 1593 1410';
const L = 'M0 0H229V1184H608V1408H0Z';
const FOOT = 'M945 1184H1297V1408H771L945 1245Z';
const P = 'M360 3H1091A501 501 0 0 1 1091 1005H883V1215L672 1410V800H1081A297 297 0 0 0 1081 205H360Z';

/** Símbolo. `ink` = cor do L (o P herda `blue`). */
export const Marca: React.FC<{ className?: string; ink?: string; blue?: string }> = ({ className, ink = '#1f1f21', blue = '#2264ee' }) => (
    <svg viewBox={BOX} className={className} aria-hidden><path d={L + FOOT} fill={ink} /><path d={P} fill={blue} /></svg>
);

/** A logo sendo desenhada: primeiro o L, depois o P. Vai dentro de um <svg>. */
export const Traco: React.FC<{ ink?: string; blue?: string; inView?: boolean }> = ({ ink = '#1f1f21', blue = '#2264ee', inView }) => {
    const id = useId();
    const from = { pathLength: 0 };
    const play = inView ? { whileInView: { pathLength: 1 }, viewport: { once: true, amount: 0.4 } } : { animate: { pathLength: 1 } };
    return (
        <>
            <defs><clipPath id={`${id}l`}><path d={L + FOOT} /></clipPath><clipPath id={`${id}p`}><path d={P} /></clipPath></defs>
            <g clipPath={`url(#${id}l)`}><motion.path d="M114 0V1296H1300" fill="none" stroke={ink} strokeWidth="260" initial={from} {...play} transition={{ duration: 0.8, delay: 0.15, ease: [0.65, 0, 0.35, 1] }} /></g>
            <g clipPath={`url(#${id}p)`}><motion.path d="M360 104H1091A399 399 0 0 1 1091 902H777V1410" fill="none" stroke={blue} strokeWidth="260" initial={from} {...play} transition={{ duration: 1.1, delay: 0.6, ease: [0.65, 0, 0.35, 1] }} /></g>
        </>
    );
};

/** A logo enchendo de baixo pra cima, de 0 a 1. Usada como progresso do orçamento. */
export const MarcaProgresso: React.FC<{ value: number; className?: string }> = ({ value, className }) => {
    const id = useId();
    return (
        <svg viewBox="-12 -12 1617 1434" className={className} aria-hidden>
            <defs><clipPath id={id}><rect x="-20" width="1640" y="0" height="1410"
                style={{ transform: `translateY(${(1 - value) * 1420}px)`, transition: 'transform .8s cubic-bezier(.22,1,.36,1)' }} /></clipPath></defs>
            <path d={L + FOOT + P} fill="#d3e0ff" />
            <path d={L + FOOT + P} fill="#2264ee" clipPath={`url(#${id})`} />
        </svg>
    );
};

export const Assinatura: React.FC<{ light?: boolean }> = ({ light }) => (
    <span className="flex items-center gap-3">
        <Marca className="h-8 w-auto" ink={light ? '#fff' : undefined} blue={light ? '#fff' : undefined} />
        <span className="display text-lg !tracking-tight">Agência LP</span>
    </span>
);
