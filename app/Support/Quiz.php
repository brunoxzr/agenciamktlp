<?php

namespace App\Support;

/**
 * Pedido de orçamento: três perguntas e pronto. As respostas chegam como índices: o texto
 * que vai pra comanda e pro WhatsApp é sempre o daqui, nunca o que veio do navegador.
 */
class Quiz
{
    public const QUESTIONS = [
        ['label' => 'Precisa de', 'title' => 'Do que você precisa?', 'options' => ['Gravar um vídeo', 'Editar o que já gravei', 'Divulgar com criadores', 'Tudo junto']],
        ['label' => 'Local', 'title' => 'Onde você está?', 'options' => ['Em Assaí', 'Perto, até uns 50 km', 'Mais longe']],
        ['label' => 'Prazo', 'title' => 'Pra quando?', 'options' => ['O quanto antes', 'Este mês', 'Tenho uma data', 'Só quero saber o valor']],
    ];

    /** Resposta da primeira pergunta pra quem já veio de um serviço do site. */
    public const TRACKS = ['captacao' => 0, 'edicao' => 1, 'divulgacao' => 2];

    /** Ponto de partida pra equipe. @param int[] $a @return array{title: string, text: string} */
    public static function recommend(array $a): array
    {
        [$need, $place] = $a;
        $text = [
            'Combinar roteiro e data de gravação.',
            'Pedir o material gravado e combinar formato e ajustes.',
            'Escolher criadores que falam com o público da loja.',
            'Planejar gravação, edição e divulgação juntas.',
        ][$need];
        if ($need !== 1 && $place !== 0) {
            $text .= $place === 1 ? ' Incluir o deslocamento na proposta.' : ' Avaliar a ida da equipe pela distância ou fazer só a edição.';
        }

        return ['title' => ['Gravação', 'Edição', 'Criadores da região', 'Pacote completo'][$need], 'text' => $text];
    }

    /** @param int[] $a @return array<int, array{label: string, value: string}> */
    public static function describe(array $a): array
    {
        return array_map(fn ($q, $i) => ['label' => $q['label'], 'value' => $q['options'][$i]], self::QUESTIONS, $a);
    }
}
