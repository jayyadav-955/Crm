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
        Schema::table('stage_automation_rules', function (Blueprint $table) {
            $table->string('api_url')->nullable();
            $table->string('api_method')->default('POST');
            $table->json('api_payload')->nullable(); // optional dynamic payload
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
