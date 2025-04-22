<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Kreait\Firebase\Factory;

class UserNotification extends Notification
{
    use Queueable;

    protected $message, $deviceToken;

    public function __construct($message, $deviceToken = null)
    {
        $this->message = $message;
        $this->deviceToken = $deviceToken;
    }

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toDatabase($notifiable)
    {
        return [
            'title' => $this->message['title'],
            'description' => $this->message['description'],
            'link' => $this->message['link'],
        ];
    }
}
