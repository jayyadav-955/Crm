<?php

namespace App\Models;

use App\Models\Category;
use App\Observers\LeadObserver;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class Lead extends Model
{
    use LogsActivity;

    protected $table = 'leads';

    protected $fillable = [
        'pipeline_id',
        'title',
        'description',
        'company_id',
        'agent_id',
        'stage_id',
        'source_id',
        // hot /cold
    ];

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
        return $this->morphMany(LeadTimeline::class, 'model');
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

    public function getActivitylogOptions(): LogOptions
    {
        $fillable = $this->getFillable();
        return LogOptions::defaults()
            ->logOnly(array_diff($fillable, ['cformresponseid']))
            ->logOnlyDirty();
    }
}
