import React from 'react';
import { Footer, Nav } from '../Site/Shell';
import { useCompany, wa } from '../Site/kit';

export default function Privacy() {
    const c = useCompany();
    const items: [string, React.ReactNode][] = [
        ['O que a gente guarda', 'O que você escreve no formulário: nome, WhatsApp, cidade, respostas e, se você for criador, seu perfil.'],
        ['Pra que serve', 'Responder seu pedido, preparar a proposta e organizar o atendimento. Não vendemos nem repassamos seus dados.'],
        ['Quem vê', 'A equipe da agência, com login e senha. Se você continuar a conversa no WhatsApp, valem também as regras do WhatsApp.'],
        ['Cookies', 'Só os necessários pro site funcionar e proteger o formulário. Suas respostas em andamento ficam no seu navegador até você enviar ou fechar a aba.'],
        ['Seus direitos', <>Você pode pedir pra ver, corrigir ou apagar seus dados quando quiser. É só <a className="font-bold text-lp underline" href={wa(c.whatsapp, 'Olá! Quero falar sobre os meus dados.')}>chamar no WhatsApp</a>{c.email && <> ou escrever para {c.email}</>}.</>],
    ];
    return (
        <div className="site">
            <Nav />
            <main className="wrap min-h-[70vh] pb-24 pt-36 md:pt-44">
                <h1 className="titulo max-w-[14ch]">Seus dados, sem letra miúda</h1>
                <dl className="mt-12 max-w-4xl">
                    {items.map(([t, d]) => <div key={t} className="grid gap-2 border-t-2 border-mist py-6 md:grid-cols-[16rem_1fr] md:gap-8"><dt className="text-xl font-bold">{t}</dt><dd className="text-lg">{d}</dd></div>)}
                </dl>
            </main>
            <Footer />
        </div>
    );
}
