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
        Schema::create('service_packages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('khmer_name')->nullable();
            $table->string('category');
            $table->string('provider_name');
            $table->decimal('price_usd', 12, 2)->default(0);
            $table->decimal('price_khr', 15, 0)->default(0);
            $table->text('description')->nullable();
            $table->json('features')->nullable();
            $table->string('contact_phone')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('service_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('wedding_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_package_id')->constrained()->cascadeOnDelete();
            $table->date('booking_date');
            $table->string('status')->default('pending'); // pending, confirmed, completed, cancelled
            $table->decimal('agreed_price_usd', 12, 2)->default(0);
            $table->decimal('agreed_price_khr', 15, 0)->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('booked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['wedding_id', 'service_package_id', 'booking_date'], 'booking_conflict_idx');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('service_bookings');
        Schema::dropIfExists('service_packages');
    }
};
