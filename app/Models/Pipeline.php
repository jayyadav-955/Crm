<?php

namespace App\Models;
use Illuminate\Support\Facades\Cache;
use Illuminate\Database\Eloquent\Model;

class Pipeline extends Model
{
    protected $fillable = [
        'title',
        'status',
        'slug'
    ];

    protected static function boot()
    {
        parent::boot();

        static::created(fn () => Cache::forget('pipelines'));
        static::updated(fn () => Cache::forget('pipelines'));
        static::deleted(fn () => Cache::forget('pipelines'));
    }

    public function stages()
    {
        return $this->hasMany(Stage::class);
    }
}
