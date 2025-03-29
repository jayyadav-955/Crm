<?php

namespace App\Models;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\User;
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
        'customer_id',
        'agent_id',
        'stage_id',
        'source_id',
        'description'
    ];

    public function getStateAttribute()
    {
        return $this->stageData->type ?? null;
    }    

    protected $appends = ['state', 'permissions'];

    public function leadCustomer()
    {
        return $this->belongsTo(Customer::class, 'customer');
    }

    public function productcategories()
    {
        return $this->belongsToMany(Category::class, 'lead_product_category')
            ->using(LeadProductCategoryPivot::class);
    }

    public function products()
    {
        return $this->belongsToMany(Product::class)
            ->using(LeadProductPivot::class);
    }

    public function stageData()
    {
        return $this->belongsTo(Stage::class, 'stage');
    }

    public function cstageStatus()
    {
        return $this->belongsTo(CstageStatus::class, 'cstagestatus');
    }

    public function agentData()
    {
        return $this->belongsTo(User::class, 'agent');
    }

    public function leadSource()
    {
        return $this->belongsTo(LeadSource::class, 'source');
    }

    public function formresponse()
    {
        return $this->hasMany(FormResponse::class, 'responseid', 'cformresponseid');
    }

    public function dealData()
    {
        return $this->hasOne(Deals::class, 'leadid');
    }

    public function pipeline()
    {
        return $this->belongsTo(Pipeline::class, 'pipelineid');
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class, 'lead_tags')->using(LeadTagPivot::class);
    }

    public function leadshare()
    {
        return $this->hasMany(LeadShare::class, 'leadid');
    }

    public function chat(){
        return $this->belongsTo(Chat360Message::class, 'chat_m_id');
    }

    public function scopeLeadSearch(Builder $query, $term)
    {
        return $query->where(function ($query) use ($term) {
            $query->where('title', 'like', '%' . $term . '%')
                ->orWhereHas('leadCustomer', function ($query) use ($term) {
                    $query->where('name', 'like', '%' . $term . '%')
                        ->orWhere('email', 'like', '%' . $term . '%')
                        ->orWhere('aemail', 'like', '%' . $term . '%')
                        ->orWhere('phone', 'like', '%' . $term . '%')
                        ->orWhere('aphone', 'like', '%' . $term . '%')
                        ->orWhere('whatsappno', 'like', '%' . $term . '%');
                })
                ->orWhereHas('products', function ($query) use ($term) {
                    $query->where('name', 'like', '%' . $term . '%');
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