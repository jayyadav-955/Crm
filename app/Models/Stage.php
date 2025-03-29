<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Stage extends Model
{
    protected $fillable = [
        'title',
        'pipeline_id',
        'status',
        'indexno',
        'type',
        'ispositive'
    ];

    protected $casts = [
        'ispositive' => 'boolean',
    ];
}
