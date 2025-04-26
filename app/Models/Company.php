<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\Auth;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;

class Company extends Model
{
    use HasFactory, LogsActivity;

    protected $fillable = [
        'company_name',
        'business_type',
        'client_type',
        'email',
        'a_email',
        'phone',
        'a_phone',
        'address_line',
        'pincode',
        'country',
        'charge_tax',
        'website',
        'cp_name',

        'credit_limit',
        'credit_days',   //company have to pay this amount in these days after uploadin invoice
        'account_manager'
    ];

    protected $casts = ['charge_tax' => 'boolean'];

    protected $appends = ['full_address'];

    public function businessType()
    {
        return $this->belongsTo(BusinessType::class, 'business_type');
    }

    public function cityState()
    {
        return $this->belongsTo(PostalCode::class, 'pincode', 'pincode');
    }

    public function getFullAddressAttribute()
    {
        $address = $this->address_line;

        if ($this->relationLoaded('cityState') && $this->cityState) {
            $city = $this->cityState->district;
            $state = $this->cityState->state;
            $pincode = $this->pincode;

            $address .= ", $city, $state - $pincode";
        }

        return $address;
    }

    public function accountManager()
    {
        return $this->belongsTo(User::class, 'account_manager');
    }

    public function scopeCompanySearch(Builder $query, $term)
    {
        return $query->where(function ($query) use ($term) {
            $query->orWhere('company_name', 'like', '%' . $term . '%')
                ->orWhere('email', 'like', '%' . $term . '%')
                ->orWhere('a_email', 'like', '%' . $term . '%')
                ->orWhere('phone', 'like', '%' . $term . '%')
                ->orWhere('a_phone', 'like', '%' . $term . '%')
                ->orWhere('website', 'like', '%' . $term . '%')
                ->orWhereHas('cityState', function ($query) use ($term) {
                    $query->where('district', 'like', '%' . $term . '%')
                        ->orWhere('state', 'like', '%' . $term . '%');
                })->orWhereHas('documents', function ($query) use ($term) {
                    $query->where('document_id', 'like', '%' . $term . '%');
                });
        });
    }

    public function scopeAccessFiltered(Builder $query): Builder
    {
        $user = Auth::user();

        if ($user->hasRole('Sales Manager')) {
            $reportee_ids = $user->reportees->pluck('id')->toArray();
            $query->where('account_manager', Auth::id())
                ->orWhereIn('account_manager', $reportee_ids);
        } elseif (!cando('list-company-others')) {
            $query->where('account_manager', Auth::id());
        }

        return $query;
    }

    public function services()
    {
        return $this->hasMany(CompanyService::class);
    }

    public function documents()
    {
        return $this->hasMany(Document::class);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty();
    }
}
