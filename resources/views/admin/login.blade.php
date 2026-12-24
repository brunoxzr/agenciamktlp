<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Entrar | Agência LP</title>
    <link rel="icon" type="image/svg+xml" href="/images/icon.svg">
    @vite(['resources/css/app.css'])
</head>
<body class="site grid min-h-screen lg:grid-cols-[1fr_minmax(26rem,38rem)]">
    <div class="flex items-center bg-lp p-6 lg:p-16">
        <svg viewBox="0 0 1593 1410" class="h-12 w-auto lg:h-auto lg:w-full lg:max-w-lg" fill="#fff" aria-hidden="true"><path d="M0 0H229V1184H608V1408H0ZM945 1184H1297V1408H771L945 1245ZM360 3H1091A501 501 0 0 1 1091 1005H883V1215L672 1410V800H1081A297 297 0 0 0 1081 205H360Z"/></svg>
    </div>
    <main class="flex flex-col justify-center px-6 py-10 lg:px-16">
        <h1 class="text-5xl">Entrar no painel</h1>
        <p class="mt-3">Acesso da equipe da Agência LP.</p>
        @if (session('error') || $errors->any())
            <p role="alert" class="mt-6 rounded-[4px] bg-[#fdeaea] p-4 font-medium text-[#8f1d24]">{{ session('error') ?? $errors->first() }}</p>
        @endif
        <form id="login" action="/admin/entrar" method="POST" class="mt-8 space-y-5">
            @csrf
            <label class="block"><span class="mb-1.5 block font-bold">E-mail</span>
                <input class="campo" type="email" name="email" value="{{ old('email') }}" autocomplete="username" required @if (! old('email')) autofocus @endif></label>
            <div>
                <div class="mb-1.5 flex justify-between"><label for="password" class="font-bold">Senha</label>
                    <button type="button" id="reveal" aria-pressed="false" class="text-[15px] underline">Mostrar</button></div>
                <input class="campo" type="password" id="password" name="password" autocomplete="current-password" required @if (old('email')) autofocus @endif>
            </div>
            <label class="flex items-center gap-3"><input type="checkbox" name="remember" value="1" class="h-5 w-5 accent-lp"> Manter conectado neste aparelho</label>
            <button class="btn btn-lp" type="submit">Entrar</button>
        </form>
        <a href="/" class="mt-12 self-start underline underline-offset-4">Voltar ao site</a>
    </main>
    <script>
        const password = document.getElementById('password'), reveal = document.getElementById('reveal');
        reveal.onclick = () => { const show = password.type === 'password'; password.type = show ? 'text' : 'password'; reveal.textContent = show ? 'Ocultar' : 'Mostrar'; reveal.setAttribute('aria-pressed', show); };
        document.getElementById('login').onsubmit = (e) => { const b = e.target.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Entrando…'; };
    </script>
</body>
</html>
