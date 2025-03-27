<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformUrl extends Model
{
    protected $fillable = [
        'link',
        'category_id'
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
