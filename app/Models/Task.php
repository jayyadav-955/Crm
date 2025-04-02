<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'title',
        'description',
        'model_type',
        'model_id',
        'assignee',
        'assignor',
        'start_time',
        'end_time',
        'status'
    ];

    public function model()
    {
        return $this->morphTo();
    }

    public function assigneeUser()
    {
        return $this->belongsTo(User::class,'assignee');
    }

    public function assiginorUser()
    {
        return $this->belongsTo(User::class,'assignor');
    }
}
