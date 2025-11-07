<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MeetingM extends Model
{
    protected $table = 'new_meeting';
    protected $fillable = [
        'company_id',
        'user_id',
        'title',
        'date',
        'time',
        'attendee_name',
        'attendee_title',
        'meeting_type',
        'recipient_phone',
        'status',
        'created_at',
        'updated_at',
    ];

    // protected $casts = [
    //     'date' => 'date',
    //     'time' => 'datetime:H:i:s',
    //     'created_at' => 'datetime',
    //     'updated_at' => 'datetime',
    // ];

    public function getMeetingDateTimeAttribute()
    {
        return \Carbon\Carbon::
        parse($this->date . ' ' . $this->time);
    }
    public function user()
{
    return $this->belongsTo(\App\Models\User::class, 'user_id', 'id');
}
}