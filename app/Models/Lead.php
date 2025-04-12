<?php

namespace App\Models;

use App\Models\Category;
use App\Observers\LeadObserver;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class Lead extends Model
{
    protected $table = 'leads';

    protected $fillable = [
        'pipeline_id',
        'title',
        'description',
        'company_id',
        'agent_id',
        'stage_id',
        'source_id',
        'type'
    ];

    public static function findByPermission($lead)
    {
        $leadId = $lead instanceof self ? $lead->id : $lead;

        $query = static::where('id', $leadId);

        if (!cando('list-lead-others')) {
            $query->where('agent_id', Auth::id());
        }

        return $query->firstOrFail();
    }

    protected static function boot()
    {
        parent::boot();
        Lead::observe(LeadObserver::class);
    }

    public function notes()
    {
        return $this->morphMany(Note::class, 'model');
    }

    public function pipeline()
    {
        return $this->belongsTo(Pipeline::class, 'pipeline_id');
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
        return $this->belongsTo(Stage::class, 'stage_id');
    }

    public function source()
    {
        return $this->belongsTo(LeadSource::class, 'source_id');
    }

    public function categories()
    {
        return $this->belongsToMany(Category::class, 'lead_category', 'lead_id', 'category_id');
    }

    public function scopeLeadSearch(Builder $query, $term)
    {
        return $query->where(function ($query) use ($term) {
            $query->where('title', 'like', '%' . $term . '%')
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
