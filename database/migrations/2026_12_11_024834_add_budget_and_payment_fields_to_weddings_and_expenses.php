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
        Schema::table('weddings', function (Blueprint $table) {
            $table->decimal('budget_usd', 12, 2)->default(0)->after('banner_image');
            $table->decimal('budget_khr', 15, 0)->default(0)->after('budget_usd');
        });

        Schema::table('expenses', function (Blueprint $table) {
            $table->decimal('paid_amount', 15, 2)->default(0)->after('amount');
            $table->string('payment_status')->default('paid')->after('paid_amount'); // unpaid, partial, paid
            $table->date('due_date')->nullable()->after('expense_date');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('expenses', function (Blueprint $table) {
            $table->dropColumn(['paid_amount', 'payment_status', 'due_date']);
        });

        Schema::table('weddings', function (Blueprint $table) {
            $table->dropColumn(['budget_usd', 'budget_khr']);
        });
    }
};
