import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Work } from '../types';
import { Loop, Titulo, ease, lockScroll } from './kit';

/** Um vídeo por vez no centro. Os vizinhos ficam apagados, só chamando pro próximo. */
export const Videos: React.FC<{ works: Work[]; title: string; reel: string }> = ({ works, title, reel }) => {
    const [at, setAt] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [paused, setPaused] = useState(false);
    const dragged = useRef(false);
    const n = works.length;
    const go = (d: number) => setAt((v) => (v + d + n) % n);
    const arrow = 'grid h-12 w-12 place-items-center rounded-full transition-colors hover:bg-mist';

    return (
        <section id="videos" className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-16">
            <div className="wrap text-center"><Titulo>{title}</Titulo></div>
            <motion.div initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.9, ease }}>
                <motion.div role="group" aria-label="Vídeos" className="relative mx-auto mt-9 aspect-[9/16] h-[min(58svh,42rem)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
                            onPanStart={() => { dragged.current = true; }}
                            onPanEnd={(_, i) => { if (Math.abs(i.offset.x) > 40 && Math.abs(i.offset.x) > Math.abs(i.offset.y)) go(i.offset.x < 0 ? 1 : -1); setTimeout(() => { dragged.current = false; }, 50); }}>
                    {works.map((w, i) => {
                        let d = (i - at + n) % n;
                        if (d > n / 2) d -= n;
                        const far = Math.abs(d);
                        return (
                            <motion.button key={w.id} type="button" tabIndex={-1} aria-hidden={d !== 0} aria-label={w.title} onClick={() => !dragged.current && d !== 0 && setAt(i)}
                                           initial={false} animate={{ x: `${d * 108}%`, scale: d === 0 ? 1 : 0.82, opacity: far > 2 ? 0 : d === 0 ? 1 : 0.22 }} transition={{ duration: 0.75, ease }}
                                           className="absolute inset-0 overflow-hidden rounded-l-[4px] rounded-r-[4.5rem] bg-mist" style={{ cursor: 'inherit' }}>
                                <Loop src={w.video} poster={w.poster} active={d === 0 && !paused && !playing} onEnd={n > 1 ? () => go(1) : undefined} className="pointer-events-none h-full w-full object-cover" />
                            </motion.button>
                        );
                    })}
                </motion.div>
                <div className="mt-5 flex items-center justify-center gap-4">
                    {n > 1 && <button onClick={() => go(-1)} aria-label="Vídeo anterior" className={arrow}><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M15 4L7 12L15 20" /></svg></button>}
                    <p className="w-56 text-center text-lg font-bold" aria-live={paused ? 'polite' : 'off'}>{works[at].title}</p>
                    {n > 1 && <button onClick={() => go(1)} aria-label="Próximo vídeo" className={arrow}><svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M9 4L17 12L9 20" /></svg></button>}
                </div>
                <p className="mt-2 flex justify-center gap-7 font-bold">
                    <button onClick={() => setPaused(!paused)} className="py-2 hover:text-lp">{paused ? 'Continuar' : 'Pausar'}</button>
                    {reel && <button onClick={() => setPlaying(true)} className="py-2 text-lp underline decoration-2 underline-offset-[6px]">Assistir com som</button>}
                </p>
            </motion.div>
            {playing && <Player src={reel} onClose={() => setPlaying(false)} />}
        </section>
    );
};

const Player: React.FC<{ src: string; onClose: () => void }> = ({ src, onClose }) => {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        ref.current!.showModal();
        lockScroll(true);
        return () => lockScroll(false);
    }, []);
    return (
        <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label="Reel da agência"
                className="m-auto max-h-none max-w-none overflow-visible bg-transparent backdrop:bg-ink/90">
            <video src={src} controls autoPlay playsInline className="h-[84svh] max-w-[92vw] bg-black" />
            <button onClick={() => ref.current!.close()} className="btn btn-white absolute -top-2 right-0 !min-h-11 -translate-y-full text-[15px]">Fechar</button>
        </dialog>
    );
};
