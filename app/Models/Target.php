<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Target extends Model
{
    protected $table = 'Targets';

    protected $fillable = [
        'amount',
        'assignee',
        'assignor',
        'start_date',
        'end_date',
        'description'
    ];

    public function model()
    {
        return $this->morphTo();
    }

    public function assigneeUser()
    {
        return $this->belongsTo(User::class,'assignee');
    }

    public function assignorUser()
    {
        return $this->belongsTo(User::class,'assignor');
    }
}
