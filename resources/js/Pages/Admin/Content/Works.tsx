import React from 'react';
import { CrudPage } from '../../../Admin/CrudPage';
import { ContentTabs } from '../../../Admin/ui';

export default function Works({ rows }: { rows: any[] }) {
    return <CrudPage title="Conteúdo do site" subtitle="Passam um por vez no site, nesta ordem." tabs={<ContentTabs />} noun="vídeo" endpoint="/admin/site/videos" rows={rows}
        primary={(r) => r.title} secondary={(r) => r.caption} image={(r) => r.poster}
        fields={[
            { name: 'title', label: 'Título', required: true, half: true },
            { name: 'caption', label: 'Legenda', half: true },
            { name: 'poster', label: 'Capa', type: 'image', required: true, hint: 'Em pé, 9:16.' },
            { name: 'video', label: 'Vídeo', type: 'video', hint: 'Em pé, 9:16, sem som. Trechos de até 6 segundos deixam o site rápido.' },
            { name: 'url', label: 'Link do post', type: 'url', placeholder: 'https://instagram.com/…' },
            { name: 'active', label: 'Mostrar no site', type: 'toggle' },
        ]} />;
}
