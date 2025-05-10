<?php

namespace App\Models;

use App\Observers\OrderObserver;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Order extends Model implements HasMedia
{
    use InteractsWithMedia, SoftDeletes;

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
        'is_new',
        'invoice_number', // Invoice number from the tally 
        'invoice_date', // Invoice date from the tally 
        'deleted_at',
        'admin_remark'
    ];

    protected $appends = ['invoice', 'username'];

    public function getInvoiceAttribute()
    {
        $media = $this->getFirstMedia('invoices');
        return $media ? [
            'file_type' => $media->mime_type,
            'name' => $media->name,
            'file_name' => $media->file_name,
            'url' => $media->getUrl(),
        ] : null;
    }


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
        return $this->belongsToMany(Transaction::class, 'order_transaction', 'order_id', 'transaction_id')
            ->withPivot('amount_deducted');
    }
}
