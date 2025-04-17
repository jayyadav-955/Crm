<?php

namespace App\Models;

use App\Observers\TicketObserver;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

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

    protected static function boot()
    {
        parent::boot();
        Ticket::observe(TicketObserver::class);
    }

    public function notes()
    {
        return $this->morphMany(Note::class, 'model');
    }

    public function lead()
    {
        return $this->belongsTo(Lead::class, 'lead_id');
    }

    public function helptopic()
    {
        return $this->belongsTo(TicketHelpTopic::class, 'help_topic_id');
    }

    public function timeline()
    {
        return $this->morphMany(Timeline::class, 'model');
    }

    public function company()
    {
        return $this->belongsTo(Company::class, 'company_id');
    }

    public function agent()
    {
        return $this->belongsTo(User::class, 'agent_id');
    }

    public function stage()
    {
        return $this->belongsTo(TicketStage::class, 'stage_id');
    }

    public function source()
    {
        return $this->belongsTo(TicketSource::class, 'source_id');
    }

    public function service()
    {
        return $this->belongsTo(Category::class, 'service_id');
    }

    public function scopeTicketSearch(Builder $query, $term)
    {
        return $query->where(function ($query) use ($term) {
            $query->where('subject', 'like', '%' . $term . '%')
                ->orWhereHas('company', function ($query) use ($term) {
                    $query->where('company_name', 'like', '%' . $term . '%')
                        ->orWhere('email', 'like', '%' . $term . '%')
                        ->orWhere('a_email', 'like', '%' . $term . '%')
                        ->orWhere('phone', 'like', '%' . $term . '%')
                        ->orWhere('a_phone', 'like', '%' . $term . '%');
                });
        });
    }
}
