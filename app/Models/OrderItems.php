<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderItems extends Model
{
    protected $fillable = [
        'order_id',
        'service_id',
        'unit_price',
        'quantity',
        'extra_quantity',
        'tax_percent',
        'total_amount'
    ];

    protected $appends = ['service_name'];

    public function getServiceNameAttribute()
    {
        return Service::find($this->service_id)->title;
    }

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function service()
    {
        return $this->belongsTo(Service::class);
    }
}
