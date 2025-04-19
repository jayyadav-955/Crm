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
        return $this->belongsTo(User::class, 'assignee');
    }

    public function assignorUser()
    {
        return $this->belongsTo(User::class, 'assignor');
    }

    public function getAchievedAmountAttribute()
    {
        $amount = Order::where('accounts_status', 'approved')
            ->where('created_by', $this->assignee)
            ->whereBetween('created_at', [$this->start_date, $this->end_date])
            ->sum('total_amount');

        return $amount;
    }
}
