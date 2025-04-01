<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Note extends Model
{
    protected $fillable = [
        'title',
        'description',
        'pinned',
        'model_type',
        'model_id',
        'user_id'
    ];

    public function model()
    {
        return $this->morphTo();
    }
}
