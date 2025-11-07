<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class companyjourney extends Model
{
    
    protected $table = 'company_journey';

    protected $fillable = [
        'company_id',
        'user_id',
        'journey',
        'created_by',
        'updated_by',
    ];

    // public function company()
    // {
    //     return $this->hasOne(NewSalesCrmM::class, 'company_id');
    // }



}
