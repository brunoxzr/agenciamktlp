<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Service;
use App\Models\User;
use App\Models\Work;
use App\Support\SiteDefaults;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/** Conteúdo inicial do site + primeiro administrador. Rodar de novo não duplica nem sobrescreve nada. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (User::doesntExist()) {
            $email = env('ADMIN_EMAIL', 'admin@agencialp.local');
            $password = env('ADMIN_PASSWORD') ?: Str::password(14, symbols: false);
            User::create(['name' => env('ADMIN_NAME', 'Administrador'), 'email' => $email, 'password' => $password, 'role' => 'admin']);
            $this->command?->warn("Acesso ao painel: {$email} / {$password}  (troque em Acesso e segurança)");
        }

        if (Service::doesntExist()) {
            foreach (SiteDefaults::services() as $i => [$track, $name, $summary, $includes]) {
                Service::create(compact('track', 'name', 'summary', 'includes') + ['order' => $i + 1]);
            }
        }
        if (Work::doesntExist()) {
            foreach (SiteDefaults::works() as $i => [$title, $caption, $file]) {
                Work::create(compact('title', 'caption') + ['video' => "/media/{$file}.mp4", 'poster' => "/media/{$file}.webp", 'order' => $i + 1]);
            }
        }
        if (Faq::doesntExist()) {
            foreach (SiteDefaults::faqs() as $i => [$question, $answer]) {
                Faq::create(compact('question', 'answer') + ['order' => $i + 1]);
            }
        }
    }
}
