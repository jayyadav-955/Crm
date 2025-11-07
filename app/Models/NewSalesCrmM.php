<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NewSalesCrmM extends Model
{
  protected $table = 'newsales_crm';
  protected $fillable = [
        'company',
        'user_id',
        'name',
        'email',
        'address',
        'phone',
        'revenue',
        'designation',
        'description',
        'status',
        'product',
        'website',
        'linkedin',
        'company_type', // New field for company type
        'created_by',
        'updated_by',
    ];
    
    
public function companyJourney()
{
    return $this->hasOne(companyjourney::class, 'company_id', 'id');
}
    // Additional methods or relationships can be defined here
}
