<?php

namespace App\Support;

/** Textos e dados iniciais. O que for salvo no painel entra por cima disto. */
class SiteDefaults
{
    public static function for(string $key): array
    {
        return match ($key) {
            'content' => [
                'hero_title' => 'Sua loja no celular da cidade.',
                'hero_text' => 'Agência de vídeo em Assaí e região. A gente grava, edita e divulga.',
                'hero_cta' => 'Pedir orçamento',
                'wall_title' => 'Loja daqui. Vídeo nosso.',
                'reel_video' => '/media/reel.mp4',
                'proof_number' => '83,4 mil',
                'proof_text' => 'visualizações em 30 dias, só no nosso perfil.',
                'services_title' => 'O que a gente faz',
                'people_title' => 'Quem está por trás',
                'faq_title' => 'Dúvidas',
                'footer_title' => 'Bora gravar o seu?',
                'seo_title' => 'Agência de vídeo e marketing em Assaí-PR | Agência LP',
                'seo_description' => 'Gravação, edição de Reels, drone, fotos e criadores da região para a sua loja aparecer. Em Assaí, Londrina, Ibiporã e Jataizinho. Peça orçamento.',
            ],
            'company' => [
                'name' => 'Agência LP | Marketing',
                'whatsapp' => '5543996517941',
                'email' => '',
                'instagram' => '',
                'city' => 'Assaí, Paraná',
                'region' => ['Assaí', 'Nova América da Colina', 'Jataizinho', 'Ibiporã', 'Londrina'],
                'document' => '',
                'notify_email' => '',
                'deadline_alert_days' => 3,
            ],
            default => [],
        };
    }

    public static function services(): array
    {
        return [
            ['captacao', 'Vídeo com celular', 'Rápido e espontâneo, com cara de Stories.', ['Mostra a rotina e o atendimento', 'Fica pronto mais rápido']],
            ['captacao', 'Vídeo com câmera', 'Imagem de cinema pra sua empresa ou evento.', ['Inauguração, casamento, aniversário', 'A gente combina antes os momentos que não podem faltar']],
            ['captacao', 'Drone', 'Sua fachada, chácara ou festa vista de cima.', ['Depende do clima e de autorização no local']],
            ['captacao', 'Fotos', 'Produto, retrato e campanha.', ['No estúdio ou aí na sua loja']],
            ['edicao', 'Roteiro', 'A gente escreve o que falar e dirige na hora.', ['Curto, sem decorar texto']],
            ['edicao', 'Edição rápida', 'Corte, legenda e música pra postar sempre.', ['Funciona com vídeo que você já gravou']],
            ['edicao', 'Edição de campanha', 'Pra aquele vídeo que precisa impressionar.', ['Cor, som e textos animados']],
            ['edicao', 'Stories que vendem', 'A sequência certa pra levar o cliente até o WhatsApp.', ['Você sabe o que postar em cada dia']],
            ['divulgacao', 'Criador da cidade', 'Quem seu cliente já conhece, falando da sua loja.', ['Perfis de 1 mil a 3 mil seguidores']],
            ['divulgacao', 'Criador grande', 'Pra inauguração e promoção que muita gente precisa ver.', ['Perfis de 25 mil seguidores ou mais']],
            ['divulgacao', 'Post em dupla', 'O mesmo vídeo no seu perfil e no do criador.', ['Soma os dois públicos']],
        ];
    }

    public static function works(): array
    {
        return [
            ['Bar e pizzaria', 'Dica do que pedir na primeira visita', 'bar'],
            ['Loja de celulares', 'Apresentação da loja', 'celulares'],
            ['Loja de bonés', 'Black Friday relâmpago', 'bones'],
            ['Pizzaria e restaurante', 'Chamada para o fim de semana', 'restaurante'],
            ['Presentes e cosméticos', 'Tour pela loja', 'presentes'],
            ['Moda', 'Look de fim de ano', 'moda'],
        ];
    }

    public static function faqs(): array
    {
        return [
            ['Quanto custa?', 'Depende do que você precisa. Responda três perguntas e a gente manda a proposta por escrito. Pedir não obriga a fechar.'],
            ['E se eu for de outra cidade?', 'A equipe vai até uns 50 km de Assaí: Londrina, Ibiporã, Jataizinho, Nova América da Colina. O deslocamento entra na proposta. De mais longe, você grava no celular, manda pra gente e recebe o vídeo pronto.'],
            ['Já tenho os vídeos. Vocês só editam?', 'Sim. Manda o material, a gente avalia e combina prazo e ajustes antes de começar.'],
            ['Tenho vergonha de aparecer. E agora?', 'Você não precisa aparecer. Dá pra mostrar o produto, a equipe ou chamar um criador da região pra falar da sua loja.'],
            ['Em quanto tempo fica pronto?', 'O prazo vai escrito na proposta. Se você tem data marcada, avisa no primeiro contato.'],
        ];
    }
}
