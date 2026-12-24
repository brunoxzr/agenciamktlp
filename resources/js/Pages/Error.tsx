import React from 'react';
import { Assinatura } from '../Site/brand';

const TEXT: Record<number, [string, string]> = {
    403: ['Essa área não é sua.', 'Seu usuário não tem permissão pra ver esta página.'],
    404: ['Essa cena foi cortada.', 'A página mudou de lugar ou nunca existiu.'],
    429: ['Calma, câmera travou.', 'Foram muitas tentativas seguidas. Espere um minuto.'],
    500: ['Deu erro na gravação.', 'O problema é do nosso lado. Tente de novo daqui a pouco.'],
    503: ['Intervalo rápido.', 'O site está em manutenção e volta logo.'],
};
export default function ErrorPage({ status }: { status: number }) {
    const [title, text] = TEXT[status] ?? TEXT[500];
    return (
        <main className="site flex min-h-screen flex-col justify-between !bg-lp p-6 text-white md:p-12">
            <a href="/"><Assinatura light /></a>
            <div>
                <h1 className="max-w-[10ch] text-[clamp(3rem,10vw,8rem)] !leading-[.92]">{title}</h1>
                <p className="mt-6 text-xl">{text}</p>
                <a href="/" className="btn btn-white mt-8">Voltar pro início</a>
            </div>
        </main>
    );
}
