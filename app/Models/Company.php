<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Company extends Model implements HasMedia
{
    use InteractsWithMedia, LogsActivity;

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
        'gst_no',
        'aadhar_no',
        'pan_no',
        'website',
        'cp_name',
        
        'credit_limit',
        'credit_days',   //company have to pay this amount in these days after uploadin invoice
        'account_manager'
    ];

    protected $hidden = ['media'];

    public function businessType()
    {
        return $this->belongsTo(BusinessType::class, 'business_type');
    }

    public function cityState()
    {
        return $this->belongsTo(PostalCode::class, 'pincode', 'pincode');
    }

    public function accountManager(){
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
                ->orWhere('gst_no', 'like', '%' . $term . '%')
                ->orWhere('aadhar_no', 'like', '%' . $term . '%')
                ->orWhere('pan_no', 'like', '%' . $term . '%')
                ->orWhere('website', 'like', '%' . $term . '%')
                ->orWhereHas('cityState', function ($query) use ($term) {
                    $query->where('district', 'like', '%' . $term . '%')
                        ->orWhere('state', 'like', '%' . $term . '%');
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

    public function getAttachmentsAttribute()
    {
        $allMedia = $this->getMedia("*");

        $fileDetails = $allMedia->mapWithKeys(function (Media $media) {
            return [
                $media->collection_name => [
                    'file_type' => $media->mime_type,
                    'name' => $media->name,
                    'file_name' => $media->file_name,
                    'url' => $media->getUrl(),
                ]
            ];
        });

        return $fileDetails;
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty();
    }
}
