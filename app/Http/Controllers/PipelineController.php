<?php

namespace App\Http\Controllers;

use App\Models\Pipeline;
use App\Models\Stage;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PipelineController extends Controller
{
    public function index()
    {
        $pipelines = Pipeline::get();
        return Inertia::render('configuration/Pipeline/Index', compact('pipelines'));
    }

    public function create()
    {
        return Inertia::render('configuration/Pipeline/Form');
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:50|unique:pipelines,title,' . $request->id,
            'slug' => 'required|max:50|unique:pipelines,slug,' . $request->id,
            'stages' => 'required|array',
            'stages.*.title' => 'required|string|max:50',
            'stages.*.indexno' => 'required|integer',
            'stages.*.type' => 'required|in:open,closed',
            'stages.*.ispositive' => 'boolean',
            'stages.*.status' => 'boolean',
        ]);

        try {
            DB::beginTransaction();

            // Determine if creating or updating
            $pipeline = $request->id
                ? Pipeline::findOrFail($request->id)
                : new Pipeline();

            // Create or update pipeline
            $pipeline->fill([
                'title' => $request->title,
                'slug' => $request->title,
                'status' => $request->status,
            ]);
            $pipeline->save();
            
            $existingStageIds = $pipeline->stages()->pluck('id')->toArray();

            $newStageIds = [];
            foreach ($request->stages as $stage) {
                $stageModel = $pipeline->stages()->updateOrCreate(
                    ['id' => $stage['id'] ?? null],  // Update if ID exists, otherwise create
                    [
                        'title' => $stage['title'],
                        'indexno' => $stage['indexno'],
                        'type' => $stage['type'],
                        'ispositive' => $stage['ispositive'],
                        'status' => $stage['status'] ?? true
                    ]
                );
                $newStageIds[] = $stageModel->id;
            }

            // Remove stages that were not included in the request
            $stagesToDelete = array_diff($existingStageIds, $newStageIds);
            Stage::whereIn('id', $stagesToDelete)->delete();

            DB::commit();

            $message = $request->id ? 'pipelineUpdate' : 'pipelineStore';
            ResponseService::successResponse($message);
        } catch (\Throwable $e) {
            DB::rollBack();
            ResponseService::errorResponse($e);
        }
    }

    public function edit(Pipeline $pipeline)
    {
        $pipeline = [
            'id' => $pipeline->id,
            'title' => $pipeline->title,
            'slug' => $pipeline->slug,
            'stages' => $pipeline->stages
                ->sortBy('indexno')
                ->map(function ($stage) {
                    return [
                        'id' => $stage->id,
                        'title' => $stage->title,
                        'indexno' => $stage->indexno,
                        'type' => $stage->type,
                        'ispositive' => $stage->ispositive,
                        'status' => $stage->status,
                    ];
                })->values()->toArray(),
            'status' => $pipeline->status,
        ];

        return Inertia::render('configuration/Pipeline/Form', compact('pipeline'));
    }


    public function destroy(Pipeline $pipeline)
    {
        try {
            $pipeline->delete();
            ResponseService::successResponse('pipelineDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
