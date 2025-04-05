<?php

namespace App\Http\Controllers;

use App\Models\TicketStage;
use App\Models\TicketHelpTopic;
use Inertia\Inertia;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;


class TicketHelpTopicController extends Controller
{
    
    public function index()
    {
        $tickethelptopics = TicketHelpTopic::get();
        return Inertia::render('configuration/TicketHelpTopic/Index', compact('tickethelptopics'));
    }

    public function create()
    {
        return Inertia::render('configuration/TicketHelpTopic/Form');
    }
    
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:50|unique:ticket_help_topics,title,' . $request->id,// ticket_help_topics--> validating in ticket_help_topics table fore unique values
            'stages' => 'required|array',
            'stages.*.title' => 'required|string|max:50',
            'stages.*.indexno' => 'required|integer',
            'stages.*.type' => 'required|in:open,closed',
            'stages.*.status' => 'boolean',
        ]);

        try {
            DB::beginTransaction();

            // Determine if creating or updating
            $helptopic = $request->id
                ? TicketHelpTopic::findOrFail($request->id)
                : new TicketHelpTopic();

            // Create or update helptopic
            $helptopic->fill([
                'title' => $request->title,
                'status' => $request->status,
            ]);
            $helptopic->save();
            
            $existingStageIds = $helptopic->stages()->pluck('id')->toArray();

            $newStageIds = [];
            foreach ($request->stages as $stage) {
                $stageModel = $helptopic->stages()->updateOrCreate(
                    ['id' => $stage['id'] ?? null],  // Update if ID exists, otherwise create
                    [
                        'title' => $stage['title'],
                        'indexno' => $stage['indexno'],
                        'type' => $stage['type'],
                        'status' => $stage['status'] ?? true
                    ]
                );
                $newStageIds[] = $stageModel->id;
            }

            // Remove stages that were not included in the request
            $stagesToDelete = array_diff($existingStageIds, $newStageIds);
            TicketStage::whereIn('id', $stagesToDelete)->delete();

            DB::commit();

            $message = $request->id ? 'helptopicUpdate' : 'helptopicStore';
            ResponseService::successResponse($message);
        } catch (\Throwable $e) {
            DB::rollBack();
            ResponseService::errorResponse($e);
        }
    }

    public function edit(TicketHelpTopic $ticketHelpTopic)
    {   
        $tickethelptopic = [
            'id' => $ticketHelpTopic->id,
            'title' => $ticketHelpTopic->title,
            'stages' => $ticketHelpTopic->stages
                ->sortBy('indexno')
                ->map(function ($stage) {
                    return [
                        'id' => $stage->id,
                        'title' => $stage->title,
                        'indexno' => $stage->indexno,
                        'type' => $stage->type,
                        'status' => $stage->status,
                    ];
                })->values()->toArray(),
            'status' => $ticketHelpTopic->status,
        ];
        return Inertia::render('configuration/TicketHelpTopic/Form', compact('tickethelptopic'));
    }

    public function destroy(TicketHelpTopic $ticketHelpTopic)
    {
        try {
            $ticketHelpTopic->delete();
            ResponseService::successResponse('helptopicDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
