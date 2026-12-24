import React from 'react';
import { Eye } from 'lucide-react';
import { CrudPage } from '../../../Admin/CrudPage';

export default function People({ rows }: { rows: any[] }) {
    return <CrudPage title="Quem faz a LP" subtitle="Cada pessoa ganha uma página própria e aparece na home quando você publicar." noun="pessoa" feminine endpoint="/admin/site/quem-faz" rows={rows}
        primary={(r) => r.name} secondary={(r) => r.role} image={(r) => r.photo}
        actions={(r) => <a href={`/quem-faz/${r.slug}`} target="_blank" rel="noreferrer" className="ui-icon" title="Ver a página" aria-label={`Ver a página de ${r.name}`}><Eye className="h-4 w-4" /></a>}
        fields={[
            { name: 'name', label: 'Nome', required: true, half: true, hint: 'O endereço da página nasce do nome.' },
            { name: 'role', label: 'O que faz na LP', required: true, half: true, placeholder: 'Fundador e editor' },
            { name: 'photo', label: 'Foto', type: 'image', hint: 'Em pé, com o rosto no terço de cima.' },
            { name: 'headline', label: 'Frase de abertura', required: true, placeholder: 'Uma frase que só essa pessoa diria' },
            { name: 'bio', label: 'História', type: 'textarea', required: true, hint: 'Em primeira pessoa. Pule uma linha pra separar os parágrafos.' },
            { name: 'instagram', label: 'Instagram', placeholder: '@usuario' },
            { name: 'skills', label: 'No que é bom (Enter adiciona)', type: 'tags' },
            { name: 'milestones', label: 'Trajetória', type: 'timeline' },
            { name: 'active', label: 'Publicar no site', type: 'toggle', initial: false, hint: 'Desligado, só quem está logado no painel vê a página.' },
        ]} />;
}
