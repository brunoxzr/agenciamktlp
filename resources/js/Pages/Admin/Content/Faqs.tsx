import React from 'react';
import { CrudPage } from '../../../Admin/CrudPage';
import { ContentTabs } from '../../../Admin/ui';

export default function Faqs({ rows }: { rows: any[] }) {
    return <CrudPage title="Conteúdo do site" subtitle="Dúvidas que aparecem na página e no Google." tabs={<ContentTabs />} noun="dúvida" feminine endpoint="/admin/site/duvidas" rows={rows}
        primary={(r) => r.question} secondary={(r) => r.answer}
        fields={[
            { name: 'question', label: 'Pergunta', required: true },
            { name: 'answer', label: 'Resposta', type: 'textarea', required: true },
            { name: 'active', label: 'Mostrar no site', type: 'toggle' },
        ]} />;
}
