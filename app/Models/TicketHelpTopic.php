<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TicketHelpTopic extends Model
{
    protected $fillable = [
        'title',
        'status'
    ];

    public function stages()
    {
        return $this->hasMany(TicketStage::class,'helptopic_id');
    }
}
