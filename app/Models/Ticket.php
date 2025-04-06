<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $fillable = [
        'ticketno',
        'subject',
        'stage_id',
        'agent_id',
        'company_id',
        'service_id',
        'source_id',
        'lead_id', //if ticket is created from lead
        'help_topic_id',
        'created_by',
        'description'
    ];
}
