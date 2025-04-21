<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
   protected $fillable =
   [
      'title',
      'date',
      'start_time',
      'end_time',
      'user_id',
      'agenda',
      'lead_id',
      'type',
      'location',
      'is_online',
      'meet_link'
   ];
}
