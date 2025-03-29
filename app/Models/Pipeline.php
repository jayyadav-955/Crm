<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Pipeline extends Model
{
    protected $fillable = [
        'title',
        'status',
        'slug'
    ];

    public function stages()
    {
        return $this->hasMany(Stage::class);
    }
}
