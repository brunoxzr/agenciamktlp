export interface Company {
    name: string; whatsapp: string; email: string; instagram: string; city: string; region: string[];
    document: string; notify_email?: string; deadline_alert_days?: number;
}
export type QuoteResult = {
    kind: 'orcamento' | 'criador'; code: string; name: string; whatsapp: string;
};
export interface Shared {
    company: Company;
    flash: { success?: string | null; error?: string | null; result?: QuoteResult | null };
    auth: { user: { id: number; name: string; email: string; role: 'admin' | 'equipe' } | null };
    newOrders: number;
    [key: string]: any;
}
export interface Service { id: number; name: string; track: 'captacao' | 'edicao' | 'divulgacao'; summary: string; includes: string[] | null }
export interface Work { id: number; title: string; caption: string | null; video: string | null; poster: string; url: string | null }
export interface Faq { id: number; question: string; answer: string }

export interface Ref { id: number; name: string }
export interface Client {
    id: number; name: string; business: string | null; phone: string | null; email: string | null; instagram: string | null;
    city: string | null; type: string; stage: string; about: string | null; created_at: string;
}
export interface Order {
    id: number; code: string; client_id: number; user_id: number | null; title: string; service: string | null; status: string;
    priority: string; source: 'site' | 'manual'; value_cents: number | null; due_at: string | null;
    answers: { label: string; value: string }[] | null; recommendation: string | null; notes: string | null; created_at: string;
    client?: Client; user?: Ref | null;
}
export interface Appointment {
    id: number; title: string; type: string; starts_at: string; ends_at: string | null; place: string | null; order_id: number | null;
    client_id: number | null; user_id: number | null; notes: string | null; done: boolean; client?: Ref | null; user?: Ref | null;
}
export type Options = Record<string, string>;
export interface Person {
    id: number; name: string; slug: string; role: string; photo: string | null; headline: string; bio: string; instagram: string | null;
    skills: string[] | null; milestones: { year: string; title: string; text: string | null }[] | null; active: boolean;
}
