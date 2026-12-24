<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Quem está por trás da LP: cada pessoa tem uma página própria. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('people', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('slug')->unique();
            $t->string('role');
            $t->string('photo')->nullable();
            $t->string('headline');
            $t->text('bio');
            $t->string('instagram')->nullable();
            $t->json('skills')->nullable();
            $t->json('milestones')->nullable();
            $t->boolean('active')->default(false);
            $t->unsignedInteger('order')->default(0);
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('people');
    }
};
