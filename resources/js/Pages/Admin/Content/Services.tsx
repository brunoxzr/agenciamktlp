import React from 'react';
import { CrudPage } from '../../../Admin/CrudPage';
import { ContentTabs } from '../../../Admin/ui';

export default function Services({ rows, tracks }: { rows: any[]; tracks: Record<string, string> }) {
    return <CrudPage title="Conteúdo do site" subtitle="O que abre quando a pessoa toca em Grava, Edita ou Espalha." tabs={<ContentTabs />} noun="serviço" endpoint="/admin/site/servicos" rows={rows}
        primary={(r) => r.name} secondary={(r) => `${tracks[r.track]} · ${r.summary}`}
        fields={[
            { name: 'name', label: 'Nome', required: true, half: true },
            { name: 'track', label: 'Grupo', type: 'select', options: tracks, initial: 'captacao', half: true, hint: 'Grava, edita ou espalha.' },
            { name: 'summary', label: 'Resumo', type: 'textarea', required: true, hint: 'Uma frase, até 250 letras.' },
            { name: 'includes', label: 'O que entra (Enter adiciona)', type: 'tags' },
            { name: 'active', label: 'Mostrar no site', type: 'toggle' },
        ]} />;
}
