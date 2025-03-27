<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompanyService extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'category_id',
        'platform_id',
        'username',
        'status'
    ];

    protected $appends = [
        'category_name',
        'platform_link'
    ];

    // Relationships
    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function platform()
    {
        return $this->belongsTo(PlatformUrl::class);
    }

    // Accessors
    public function getCategoryNameAttribute()
    {
        return $this->relationLoaded('category') ? $this->category->title : null;
    }

    public function getPlatformLinkAttribute()
    {
        return $this->relationLoaded('platform') ? $this->platform->link : null;
    }
}
