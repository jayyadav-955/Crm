<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Lead;
use App\Models\LeadSource;
use App\Models\Note;
use App\Models\Pipeline;
use App\Models\Stage;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class LeadController extends Controller
{
    public function fetch(Request $request, $pipeline_id)
    {
        // $user = Auth::user();
        $perPage = $request->input('perpage', 10);

        $leads = QueryBuilder::for(Lead::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'lead_search'),
            ]))
            ->where('pipeline_id', $pipeline_id)
            ->with([
                'pipeline:id,title',
                'company:id,company_name,phone',
                'agent:id,name',
                'stage:id,title',
                'source:id,title',
                'categories:id,title',
            ]);

        return response()->json(paginateResponse($leads, $perPage));
    }

    public function index($slug)
    {
        $pipeline = Pipeline::where('slug', $slug)->firstOrFail();
        return Inertia::render('Lead/Index', compact('pipeline'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create($slug)
    {
        $pipeline = Pipeline::where('slug', $slug)->firstOrFail();

        $agents = User::where('team_id', config('services.teams.sales_team_id'))->get();
        $leadsources = LeadSource::select('id', 'title')->get();
        $stages = Stage::select('id', 'pipeline_id', 'title', 'type')->where('pipeline_id', $pipeline->id)->where('type', 'open')->get();

        $categories = Category::select('id', 'title')->get();

        return Inertia::render('Lead/Form', compact('pipeline', 'agents', 'stages', 'leadsources', 'categories'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:50',
            'company_id' => 'required|exists:companies,id',
            'pipeline_id' => 'required|exists:pipelines,id',
            'agent_id' => 'required|exists:users,id',
            'source_id' => 'required|exists:lead_sources,id',
            'category_ids' => 'required|array',
            'category_ids.*' => 'exists:categories,id',
            'description' => 'required|string|max:250',
        ]);

        try {
            $initial_stage_id = Stage::where('pipeline_id', $request->pipeline_id)
                ->where('type', 'open')
                ->orderBy('indexno', 'asc')
                ->first()?->id;

            $lead = Lead::create([
                'title' => $request->title,
                'pipeline_id' => $request->pipeline_id,
                'company_id' => $request->company_id,
                'agent_id' => $request->agent_id,
                'stage_id' => $initial_stage_id,
                'source_id' => $request->source_id,
                'description' => $request->description,
            ]);

            $lead->categories()->sync($request->category_ids);

            ResponseService::successResponse('leadStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Lead $lead)
    {
        return Inertia::render('Lead/Show', [
            'leadid' => Inertia::always($lead->id),
            'lead' => fn() => $lead->load([
                'pipeline:id,title',
                'company:id,company_name,phone,pincode,cp_name,email',
                'company.cityState:pincode,district,state',
                'source:id,title',
                'categories:id,title'
            ]),
            'agent' => fn() => $lead->agent()->select('id', 'name')->first(),
            'stage' => fn() => $lead->stage()->select('id', 'title', 'indexno')->first(),
            'notes' => Inertia::lazy(fn() => $lead->notes),
            'model_type' => get_class($lead),
            'salesagents' => fn() => User::where('team_id', config('services.teams.sales_team_id'))->get(),
            'timeline' => fn() => $lead->timeline()->where('field_name', 'stage_id')->get(),
            'stagelist' => fn() => Stage::select('id', 'pipeline_id', 'indexno', 'title', 'type')->where('pipeline_id', $lead->pipeline_id)->get()
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Lead $lead)
    {
        //
    }

    public function agentupdate(Request $request, $leadid)
    {
        $request->validate([
            'agent_id' => 'required|exists:users,id'
        ]);
        $lead = Lead::findOrFail($leadid);
        // if (!$ticket->permissions['canReassign']) {
        //     abort(403);
        // }
        try {
            $lead->update(['agent_id' => $request->input('agent_id')]);
            return ResponseService::successResponse('agentUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function stageupdate(Request $request, $leadid)
    {
        $request->validate([
            'stage_id' => 'required|exists:stages,id'
        ]);
        $lead = Lead::findOrFail($leadid);
        // if (!$ticket->permissions['canReassign']) {
        //     abort(403);
        // }
        try {
            $lead->update(['stage_id' => $request->input('stage_id')]);
            return ResponseService::successResponse('stageUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }
    // 'model_type'=>'App\Models\Lead',

    public function note(Request $request)
    {
        $request->validate([
            'id' => 'nullable|exists:notes,id',
            'lead_id' => 'required|exists:leads,id',
            'title' => 'required|max:50',
            'description' => 'required|string|max:1000',
        ]);

        try {
            Note::updateOrCreate(
                [
                    'id' => $request->id,
                    'model_type' => Lead::class,
                    'model_id' => $request->lead_id,
                    'user_id' => auth()->id(),
                ],
                [

                    'title' => $request->title,
                    'description' => $request->description,
                ]
            );

            return ResponseService::successResponse('noteSaved');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Lead $lead)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Lead $lead)
    {
        //
    }
}
