import React, { useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { usePage } from '@inertiajs/react';
import Lenis from 'lenis';
import { Shared } from '../types';

export const ease = [0.22, 1, 0.36, 1] as const;
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
export const useSmoothScroll = () => useEffect(() => {
    if (reduced()) return;
    const instance = new Lenis({ duration: 1.1, autoRaf: true });
    lenis = instance;
    return () => { instance.destroy(); lenis = null; };
}, []);
export const lockScroll = (on: boolean) => {
    if (on) lenis?.stop(); else lenis?.start();
    document.documentElement.style.overflow = on ? 'hidden' : '';
};
export const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) { window.location.href = `/#${id}`; return; }
    if (lenis) lenis.scrollTo(el, { duration: 1.2 }); else el.scrollIntoView();
};

export const useCompany = () => usePage<Shared>().props.company;
export const wa = (number: string, text?: string) => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className }) => (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay, ease }}>
        {children}
    </motion.div>
);

/**
 * Vídeo mudo que só toca (e só baixa) quando está na tela. Toca mesmo com as animações
 * do sistema desligadas: aqui o vídeo é o conteúdo, não enfeite.
 * Com onEnd, repete até somar uns 5 segundos e avisa pra passar pro próximo.
 */
export const Loop: React.FC<{ src: string | null; poster: string; className?: string; active?: boolean; onEnd?: () => void }> = ({ src, poster, className, active = true, onEnd }) => {
    const ref = useRef<HTMLVideoElement>(null);
    const played = useRef(0);
    const visible = useInView(ref);
    const on = active && visible;
    useEffect(() => {
        const v = ref.current;
        if (!v || !src) return;
        if (on) { played.current = 0; v.play().catch(() => { /* autoplay bloqueado: fica a capa */ }); } else v.pause();
    }, [on, src]);
    const ended = () => {
        const v = ref.current!;
        played.current += v.duration;
        if (played.current >= 4.4) onEnd?.(); else v.play().catch(() => {});
    };
    return <video ref={ref} src={src ?? undefined} poster={poster} muted loop={!onEnd} onEnded={onEnd && ended} playsInline preload="none" aria-hidden tabIndex={-1} className={className} />;
};

/** Título que sobe palavra por palavra quando entra na tela. */
export const Titulo: React.FC<{ children: string; className?: string; as?: 'h1' | 'h2'; delay?: number }> = ({ children, className = 'titulo', as = 'h2', delay = 0 }) => {
    const Tag = motion[as];
    return (
        <Tag className={className} initial="off" whileInView="on" viewport={{ once: true, margin: '-60px' }} transition={{ staggerChildren: 0.07, delayChildren: delay }}>
            {children.split(' ').map((w, i, all) => (
                <React.Fragment key={i}>
                    <span className="-mb-[.18em] inline-block overflow-hidden pb-[.18em] align-bottom">
                        <motion.span className="inline-block origin-bottom-left" variants={{ off: { y: '115%', rotate: 6 }, on: { y: '0%', rotate: 0 } }} transition={{ duration: 0.8, ease }}>{w}</motion.span>
                    </span>{i < all.length - 1 && ' '}
                </React.Fragment>
            ))}
        </Tag>
    );
};
