<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AutomationLog extends Model
{
    protected $fillable = ['automation_flow_id', 'model_id', 'model_type', 'log_data'];

    protected $casts = [
        'log_data' => 'array'
    ];

    public function model() {
        return $this->morphTo();
    }

    public function flow() {
        return $this->belongsTo(AutomationFlow::class);
    }
}
