<?php

namespace App\Services;

use App\Models\AutomationFlow;
use App\Models\AutomationLog;
use Illuminate\Support\Facades\Http;

class FlowExecutor
{
    public function handle($model, string $event)
    {
        $flows = AutomationFlow::where('trigger_event', $event)
            ->where('model_type', get_class($model))
            ->where('active', true)
            ->get();

        foreach ($flows as $flow) {
            $this->execute($flow, $model);
        }
    }

    protected function execute(AutomationFlow $flow, $model)
    {
        $nodes = collect($flow->json_flow_data['nodes'] ?? []);
        $edges = collect($flow->json_flow_data['edges'] ?? []);

        $current = $nodes->firstWhere('type', 'trigger');

        while ($current) {
            $nextId = null;
            switch ($current['type']) {
                case 'change_stage':
                    $this->changeStage($current['data'], $model);
                    break;

                case 'api_call':
                    $nextId = $this->handleApiCall($current['data']);
                    break;

                // Add other cases like notify, assign, etc.
            }

            // Move to next node
            $edge = $edges->firstWhere('source', $current['id']);
            $nextId = $nextId ?? ($edge['target'] ?? null);
            $current = $nodes->firstWhere('id', $nextId);
        }

        AutomationLog::create([
            'automation_flow_id' => $flow->id,
            'model_id' => $model->id,
            'model_type' => get_class($model),
            'log_data' => ['status' => 'executed'],
        ]);
    }

    protected function changeStage(array $data, $model)
    {
        if (method_exists($model, 'update')) {
            $model->update(['stage' => $data['stage']]);
        }
    }

    protected function handleApiCall(array $data): ?string
    {
        $response = Http::withHeaders($data['headers'] ?? [])
            ->post($data['url'], $data['body'] ?? []);

        return $response->successful()
            ? ($data['on_success'] ?? null)
            : ($data['on_failure'] ?? null);
    }
}
