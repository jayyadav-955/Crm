<?php

namespace App\Http\Controllers;

use App\Models\AutomationFlow;
use App\Models\StageAutomationRule;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StageAutomationController extends Controller
{
    public function index()
    {
        $rules = AutomationFlow::all();

        return Inertia::render('Automation/Index', [
            'rules' => $rules,
        ]);
    }

    public function create(Request $request)
    {
        return Inertia::render('automation/Create', [
            'modelType' => 'App\\Models\\Ticket',
            'triggerEvent' => 'ticket_closed',
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'model_type' => 'required|string',
            'trigger_event' => 'required|string',
            'json_flow_data' => 'required|array',
        ]);

        AutomationFlow::create($validated);

        return redirect()->back()->with('success', 'Automation Flow Saved');
    }

    public function edit(StageAutomationRule $automation)
    {
        return Inertia::render('Automation/Edit', [
            'automation' => $automation,
        ]);
    }

    public function update(Request $request, StageAutomationRule $automation)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'model_type' => 'required|string',
            'conditions' => 'nullable|json',
            'set_stage' => 'nullable|string|max:255',
            'target_relation' => 'nullable|string|max:255',
            'target_stage_field' => 'nullable|string|max:255',

            'api_url' => 'nullable|url',
            'api_method' => 'nullable|string|in:GET,POST,PUT,DELETE',
            'api_payload' => 'nullable|json',
            'api_headers' => 'nullable|json',

            'response_conditions' => 'nullable|json',
            'response_actions' => 'nullable|json',
        ]);

        $automation->update($data);

        return redirect()->route('automation.index')->with('success', 'Automation rule updated.');
    }

    public function destroy(StageAutomationRule $automation)
    {
        $automation->delete();

        return redirect()->route('automation.index')->with('success', 'Automation rule deleted.');
    }
}
