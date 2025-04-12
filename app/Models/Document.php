<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Document extends Model implements HasMedia
{
    use InteractsWithMedia;

    protected $fillable = [
        'company_id',
        'document_id',
        'document_type'
    ];

    protected $hidden = ['media'];

    protected $appends = ['attachment'];

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('documents')
            ->singleFile();
    }

    protected function getAttachmentAttribute()
    {
        $media = $this->getFirstMedia('documents');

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
}
