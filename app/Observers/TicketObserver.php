<?php

namespace App\Observers;

use App\Events\ModelEventTriggered;
use App\Models\Timeline;
use App\Models\Ticket;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class TicketObserver
{
    protected $trackableFields = [
        'ticketno',
        'subject',
        'stage_id',
        'agent_id',
        'company_id',
        'service_id',
        'source_id',
        'lead_id',
        'help_topic_id',
        'created_by',
        'description'
    ];

    protected function logTimelineEntries($event, Ticket $ticket, array $changes = [])
    {
        if (!Auth::check()) {
            return;
        }

        $user = Auth::user();
        $batchId = Str::uuid();
        $timelineEntries = [];

        if ($event === 'updated') {
            $filteredChanges = array_filter(
                $changes,
                fn($value, $key) => in_array($key, $this->trackableFields),
                ARRAY_FILTER_USE_BOTH
            );

            foreach ($filteredChanges as $field => $newValue) {
                $oldValue = $ticket->getOriginal($field);

                $timelineEntries[] = [
                    'model_type' => get_class($ticket),
                    'model_id' => $ticket->id,
                    'field_name' => $field,
                    'old_value' => $oldValue,
                    'new_value' => $newValue,
                    'batch_id' => $batchId,
                    'event' => $event,
                    'causer_type' => get_class($user),
                    'causer_id' => $user->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        } else {
            $timelineEntries[] = [
                'model_type' => get_class($ticket),
                'model_id' => $ticket->id,
                'field_name' => 'all',
                'old_value' => null,
                'new_value' => null,
                'batch_id' => $batchId,
                'event' => $event,
                'causer_type' => get_class($user),
                'causer_id' => $user->id,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }

        if (!empty($timelineEntries)) {
            Timeline::insert($timelineEntries);
        }
    }

    public function created(Ticket $ticket)
    {
        event(new ModelEventTriggered(Ticket::class, $ticket, 'ticket_created'));
        $this->logTimelineEntries('created', $ticket);
    }

    public function updating(Ticket $ticket)
    {
        $changes = $ticket->getDirty();
        $this->logTimelineEntries('updated', $ticket, $changes);
    }

    public function deleting(Ticket $ticket)
    {
        $this->logTimelineEntries('deleted', $ticket);
    }

    public function restored(Ticket $ticket)
    {
        $this->logTimelineEntries('restored', $ticket);
    }

    public function forceDeleted(Ticket $ticket)
    {
        $this->logTimelineEntries('destroyed', $ticket);
    }
}
