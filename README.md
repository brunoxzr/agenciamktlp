# Agência LP

Site e painel da Agência LP. Laravel 13, Inertia, React 19, Tailwind 4 e SQLite.

## Rodar

```
composer install && npm install
cp .env.example .env && php artisan key:generate
php artisan migrate --seed && php artisan storage:link
npm run build
php artisan serve
```

O seed cria o administrador e mostra a senha uma vez no terminal. Painel em `/admin`.
Desenvolvendo o visual: `npm run dev` junto com o `serve`.

## Publicar

- `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` com o domínio e `SESSION_SECURE_COOKIE=true`.
- Depois de no ar, cadastre o domínio no Google Search Console e envie `/sitemap.xml`. Título e descrição da busca se mudam no painel, em Conteúdo do site.
- Preencha `MAIL_*` pra receber aviso por e-mail de cada pedido (o destino fica em Configurações).
- `php artisan migrate --force && php artisan optimize`. Backup: `database/database.sqlite` e `storage/app/public`.

## Testes

`php artisan test`
