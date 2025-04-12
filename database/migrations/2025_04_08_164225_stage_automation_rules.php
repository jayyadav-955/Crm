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
        Schema::create('stage_automation_rules', function (Blueprint $table) {
            $table->id();
            $table->string('trigger_model');
            $table->string('trigger_event');
            $table->json('conditions')->nullable();
            $table->string('target_model');
            $table->string('target_relation');
            $table->string('target_field');
            $table->string('target_value');
            $table->timestamps();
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
