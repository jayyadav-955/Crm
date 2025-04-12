<?php

namespace App\Events;

use Illuminate\Queue\SerializesModels;

class ModelEventTriggered
{
    use SerializesModels;

    public string $modelType;
    public object $modelInstance;
    public string $event;

    public function __construct(string $modelType, object $modelInstance, string $event)
    {
        $this->modelType = $modelType;               // e.g., App\Models\Lead
        $this->modelInstance = $modelInstance;       // actual Lead/Ticket model instance
        $this->event = $event;                       // e.g., lead_created, ticket_closed
    }
}

