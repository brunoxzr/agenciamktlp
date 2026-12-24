<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use App\Models\Person;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Work;
use App\Support\SiteDefaults;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Conteúdo do site: textos, serviços, vídeos e dúvidas. */
class ContentController extends Controller
{
    private const MODELS = ['servicos' => Service::class, 'videos' => Work::class, 'duvidas' => Faq::class, 'quem-faz' => Person::class];

    public function texts(): Response
    {
        return Inertia::render('Admin/Content/Texts', ['content' => Setting::read('content')]);
    }

    public function saveTexts(Request $request)
    {
        $keys = array_keys(SiteDefaults::for('content'));
        Setting::write('content', $request->validate([
            ...array_fill_keys($keys, ['required', 'string', 'max:400']),
        ], ['required' => 'Nenhum texto do site pode ficar vazio.']));

        return back()->with('success', 'Textos publicados.');
    }

    public function index(string $kind): Response
    {
        return Inertia::render('Admin/Content/' . ['servicos' => 'Services', 'videos' => 'Works', 'duvidas' => 'Faqs', 'quem-faz' => 'People'][$kind], [
            'rows' => self::MODELS[$kind]::orderBy('order')->orderBy('id')->get(),
            'tracks' => Service::TRACKS,
        ]);
    }

    public function store(Request $request, string $kind)
    {
        self::MODELS[$kind]::create($this->data($request, $kind));

        return back()->with('success', 'Publicado no site.');
    }

    public function update(Request $request, string $kind, int $id)
    {
        $this->find($kind, $id)->update($this->data($request, $kind));

        return back()->with('success', 'Alteração publicada.');
    }

    public function destroy(string $kind, int $id)
    {
        $this->find($kind, $id)->delete();

        return back()->with('success', 'Removido do site.');
    }

    public function upload(Request $request)
    {
        $file = $request->validate(['file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,mp4,webm', 'max:61440']])['file'];

        // extensão pelo conteúdo real do arquivo, não pelo nome que veio
        // caminho relativo: continua valendo se o domínio mudar
        return response()->json(['path' => '/storage/' . $file->store('site', 'public')]);
    }

    private function find(string $kind, int $id): Model
    {
        return self::MODELS[$kind]::findOrFail($id);
    }

    private function data(Request $request, string $kind): array
    {
        $media = ['nullable', 'string', 'max:300', 'regex:#^(https?://|/)#'];

        return $request->validate([
            ...match ($kind) {
                'servicos' => [
                    'name' => ['required', 'string', 'max:80'],
                    'track' => ['required', Rule::in(array_keys(Service::TRACKS))],
                    'summary' => ['required', 'string', 'max:250'],
                    'includes' => ['array', 'max:8'],
                    'includes.*' => ['string', 'max:160'],
                ],
                'videos' => [
                    'title' => ['required', 'string', 'max:80'],
                    'caption' => ['nullable', 'string', 'max:160'],
                    'video' => $media,
                    'poster' => ['required', ...array_slice($media, 1)],
                    'url' => ['nullable', 'url:http,https', 'max:250'],
                ],
                'quem-faz' => [
                    'name' => ['required', 'string', 'max:80'],
                    'role' => ['required', 'string', 'max:80'],
                    // sem foto a página não vai pro ar; o rascunho pode ser salvo
                    'photo' => ['nullable', 'required_if_accepted:active', ...array_slice($media, 1)],
                    'headline' => ['required', 'string', 'max:160'],
                    'bio' => ['required', 'string', 'max:4000'],
                    'instagram' => ['nullable', 'string', 'max:60', 'regex:/^@?[A-Za-z0-9._]+$/'],
                    'skills' => ['array', 'max:10'],
                    'skills.*' => ['string', 'max:60'],
                    'milestones' => ['array', 'max:20'],
                    'milestones.*.year' => ['required', 'string', 'max:20'],
                    'milestones.*.title' => ['required', 'string', 'max:120'],
                    'milestones.*.text' => ['nullable', 'string', 'max:400'],
                ],
                'duvidas' => [
                    'question' => ['required', 'string', 'max:200'],
                    'answer' => ['required', 'string', 'max:2000'],
                ],
            },
            'active' => ['required', 'boolean'],
            'order' => ['required', 'integer', 'min:0', 'max:9999'],
        ], ['photo.required_if_accepted' => 'Coloque uma foto antes de publicar a página.', 'milestones.*.required' => 'Cada marco precisa de ano e título.']);
    }
}
