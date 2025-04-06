<?php

namespace App\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LeadTimeline extends Model
{
    use HasFactory;

    protected $table = 'lead_timeline';

    protected $fillable = [
        'id',
        'model_type',
        'model_id',
        'field_name',
        'old_value',
        'new_value',
        'batch_id',
        'event',
        'description',
        'causer_type',
        'causer_id'
    ];

    protected $hidden = [
        'model_type',
        'batch_id',
        'description',
        'causer_type',
        'updated_at'
    ];

    public function model()
    {
        return $this->morphTo();
    }

    public function causer()
    {
        return $this->morphTo();
    }

    public function getCauserNameAttribute()
    {
        if ($this->causer_type === User::class) {
            return optional($this->causer)->name;
        }

        return null;
    }
}
