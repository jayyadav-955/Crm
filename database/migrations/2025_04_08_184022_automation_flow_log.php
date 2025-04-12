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
        Schema::create('automation_flows', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('model_type'); // App\Models\Lead or App\Models\Ticket
            $table->string('trigger_event'); // e.g., ticket.created, ticket.closed
            $table->json('json_flow_data');
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('automation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('automation_flow_id')->constrained()->cascadeOnDelete();
            $table->morphs('model'); // model_type + model_id
            $table->json('log_data')->nullable();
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
