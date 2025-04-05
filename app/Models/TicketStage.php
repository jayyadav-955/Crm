<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketStage extends Model
{
    protected $fillable = [
        'title',
        'helptopic_id',
        'status',
        'indexno',
        'type'
    ];
}
