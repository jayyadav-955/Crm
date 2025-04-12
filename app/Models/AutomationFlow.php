<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AutomationFlow extends Model
{
    protected $fillable = [
        'name', 'model_type', 'trigger_event', 'json_flow_data', 'active'
    ];

    protected $casts = [
        'json_flow_data' => 'array',
        'active' => 'boolean'
    ];
}
