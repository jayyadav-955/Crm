<?php

namespace App\Listeners;

use App\Events\ModelEventTriggered;
use App\Models\AutomationFlow;
use App\Services\FlowExecutor;

class RunAutomationFlow
{
    public function handle(ModelEventTriggered $event)
    {
        $flows = AutomationFlow::where('model_type', $event->modelType)
            ->where('trigger_event', $event->event)
            ->get();

        foreach ($flows as $flow) {
            FlowExecutor::execute($flow, $event->modelInstance);
        }
    }
}
