<?php

namespace App\Models;

use App\Observers\OrderObserver;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected static function booted()
    {
        static::observe(OrderObserver::class);
    }

    protected $fillable = [
        'company_id',
        'category_id',
        'platform_id',
        'payment_type',
        'total_amount',
        'amount_pending',
        'created_by',
        'manager_status',   //$hasManager ? 'pending' : 'approved'
        'manager_app_rej_by',
        'accounts_status',
        'accounts_app_rej_by',
        'remark',
        'manager_remark',
        'due_date',
        'is_new'
    ];

    protected $appends = ['username'];

    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    public function service()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItems::class);
    }

    public function platform_url()
    {
        return $this->belongsTo(PlatformUrl::class, 'platform_id');
    }

    public function getUsernameAttribute()
    {
        $service = CompanyService::where('company_id', $this->company_id)
            ->where('category_id', $this->category_id)
            ->where('platform_id', $this->platform_id)
            ->first();

        return $service?->username;
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function managerAppRejBy()
    {
        return $this->belongsTo(User::class, 'manager_app_rej_by');
    }

    public function accountsAppRejBy()
    {
        return $this->belongsTo(User::class, 'accounts_app_rej_by');
    }

    public function transactions()
    {
        return $this->belongsToMany(Transaction::class, 'order_transaction', 'order_id', 'transaction_id');
    }
}
