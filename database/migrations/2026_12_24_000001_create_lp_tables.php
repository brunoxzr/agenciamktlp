<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('access_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('email')->nullable();
            $t->string('event', 20);
            $t->string('ip', 45)->nullable();
            $t->string('user_agent')->nullable();
            $t->timestamp('created_at')->index();
        });

        Schema::create('settings', function (Blueprint $t) {
            $t->string('key')->primary();
            $t->json('value');
            $t->timestamps();
        });

        // conteúdo do site
        Schema::create('services', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('track', 20);
            $t->string('summary');
            $t->json('includes')->nullable();
            $t->boolean('active')->default(true);
            $t->unsignedInteger('order')->default(0);
            $t->timestamps();
        });
        Schema::create('works', function (Blueprint $t) {
            $t->id();
            $t->string('title');
            $t->string('caption')->nullable();
            $t->string('video')->nullable();
            $t->string('poster')->nullable();
            $t->string('url')->nullable();
            $t->boolean('active')->default(true);
            $t->unsignedInteger('order')->default(0);
            $t->timestamps();
        });
        Schema::create('faqs', function (Blueprint $t) {
            $t->id();
            $t->string('question');
            $t->text('answer');
            $t->boolean('active')->default(true);
            $t->unsignedInteger('order')->default(0);
            $t->timestamps();
        });

        // operação
        Schema::create('clients', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('business')->nullable();
            $t->string('phone', 20)->nullable()->index();
            $t->string('email')->nullable();
            $t->string('instagram')->nullable();
            $t->string('city')->nullable();
            $t->string('type', 20)->default('cliente');
            $t->string('stage', 20)->default('lead');
            $t->text('about')->nullable();
            $t->timestamps();
        });
        Schema::create('client_notes', function (Blueprint $t) {
            $t->id();
            $t->foreignId('client_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->text('body');
            $t->timestamps();
        });
        Schema::create('orders', function (Blueprint $t) {
            $t->id();
            $t->foreignId('client_id')->constrained()->restrictOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete(); // responsável
            $t->string('title');
            $t->string('service')->nullable();
            $t->string('status', 20)->default('nova')->index();
            $t->string('priority', 10)->default('normal');
            $t->string('source', 10)->default('manual');
            $t->unsignedBigInteger('value_cents')->nullable();
            $t->date('due_at')->nullable()->index();
            $t->json('answers')->nullable();
            $t->text('recommendation')->nullable();
            $t->text('notes')->nullable();
            $t->timestamp('delivered_at')->nullable();
            $t->timestamps();
        });
        Schema::create('order_tasks', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->string('title');
            $t->boolean('done')->default(false);
            $t->timestamps();
        });
        Schema::create('order_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('text');
            $t->timestamp('created_at');
        });
        Schema::create('events', function (Blueprint $t) {
            $t->id();
            $t->string('title');
            $t->string('type', 20)->default('gravacao');
            $t->dateTime('starts_at')->index();
            $t->dateTime('ends_at')->nullable();
            $t->string('place')->nullable();
            $t->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('client_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->text('notes')->nullable();
            $t->boolean('done')->default(false);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['events', 'order_logs', 'order_tasks', 'orders', 'client_notes', 'clients', 'faqs', 'works', 'services', 'settings', 'access_logs'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
