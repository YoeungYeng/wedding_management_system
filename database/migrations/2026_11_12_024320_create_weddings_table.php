<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('weddings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('groom_name');
            $table->string('bride_name');
            $table->date('wedding_date');
            $table->string('location');
            $table->text('venue_address')->nullable();
            $table->text('venue_map_url')->nullable();
            $table->text('story')->nullable();
            $table->string('slug')->unique();
            $table->string('banner_image')->nullable();
            $table->string('contact_phone')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('weddings');
    }
};
