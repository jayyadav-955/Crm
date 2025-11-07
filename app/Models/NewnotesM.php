<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NewnotesM extends Model
{
    protected $table = 'new_notes';

    protected $fillable = [
        'company_id',
        'user_id',
        'title',
        'description',
        'created_by',
        'updated_by',
    ];

    // public function company()
    // {
    //     return $this->belongsTo(NewSalesCrmM::class, 'company_id');
    // }
}
