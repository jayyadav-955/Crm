<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Transaction extends Model implements HasMedia
{
    use InteractsWithMedia,SoftDeletes;

    protected $fillable = [
        'bank_id',
        'amount',
        'transaction_type',
        'transaction_id',
        'remark',
        'is_verified',
        'payment_date',
        'deleted_at',
        'admin_remark'
    ];

    protected $hidden = ['media'];

    protected $appends = ['screen_shot', 'invoice'];

    public function payments()
    {
        return $this->belongsToMany(Order::class, 'order_transaction', 'transaction_id', 'order_id')
            ->withPivot('amount_deducted');
    }

    public function bank()
    {
        return $this->belongsTo(Bank::class);
    }

    protected function getScreenShotAttribute()
    {
        $media = $this->getFirstMedia('p_screenshots');

        if ($media) {
            return [
                'file_type' => $media->mime_type,
                'name' => $media->name,
                'file_name' => $media->file_name,
                'url' => $media->getUrl(),
            ];
        }

        return $media;
    }

    protected function getInvoiceAttribute()
    {
        $media = $this->getFirstMedia('invoices');

        if ($media) {
            return [
                'file_type' => $media->mime_type,
                'name' => $media->name,
                'file_name' => $media->file_name,
                'url' => $media->getUrl(),
            ];
        }

        return $media;
    }

    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('transaction_id', 'like', "%{$search}%");
        });
    }
}
