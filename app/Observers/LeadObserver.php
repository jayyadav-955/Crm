<?php

namespace App\Observers;

use App\Models\Lead;
use App\Models\LeadTimeline;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class LeadObserver
{
    protected $trackableFields = [
        'pipeline_id',
        'title',
        'description',
        'company_id',
        'agent_id',
        'stage_id',
        'source_id',
    ];

    protected function logTimelineEntries($event, Lead $lead, array $changes = [])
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
                $oldValue = $lead->getOriginal($field);

                $timelineEntries[] = [
                    'model_type' => get_class($lead),
                    'model_id' => $lead->id,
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
                'model_type' => get_class($lead),
                'model_id' => $lead->id,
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
            LeadTimeline::insert($timelineEntries);
        }
    }

    public function created(Lead $lead)
    {
        $this->logTimelineEntries('created', $lead);
    }

    public function updating(Lead $lead)
    {
        $changes = $lead->getDirty();
        $this->logTimelineEntries('updated', $lead, $changes);
    }

    public function deleting(Lead $lead)
    {
        $this->logTimelineEntries('deleted', $lead);
    }

    public function restored(Lead $lead)
    {
        $this->logTimelineEntries('restored', $lead);
    }

    public function forceDeleted(Lead $lead)
    {
        $this->logTimelineEntries('destroyed', $lead);
    }
}
