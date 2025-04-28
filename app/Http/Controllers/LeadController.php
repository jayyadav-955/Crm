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
use App\Models\Company;

use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class LeadController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('permission:list-lead|create-lead|edit-lead|delete-lead', only: ['index', 'fetch', 'show']),
            new Middleware('permission:create-lead', only: ['create', 'store']),
            new Middleware('permission:edit-lead', only: ['agentupdate', 'stageupdate', 'update', 'note']),
            new Middleware('permission:delete-lead', only: ['destroy']),
        ];
    }
    public function fetch(Request $request, $pipeline_id)
    {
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

        if (!cando('list-lead-others')) {
            $userid = Auth::id();
            $leads->where('agent_id', $userid);
        }

        return response()->json(paginateResponse($leads, $perPage));
    }

    public function index($slug)
    {
        $pipeline = Pipeline::where('slug', $slug)->firstOrFail();

        return Inertia::render('Lead/Index', [
            'pipeline' => $pipeline,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create($slug)
    {
        $pipeline = Pipeline::where('slug', $slug)->firstOrFail();

        $agents = User::where('team_id', config('services.ids.teams.sales'))->get();
        $leadsources = LeadSource::select('id', 'title')->get();
        $stages = Stage::select('id', 'pipeline_id', 'title', 'type')->where('pipeline_id', $pipeline->id)->where('type', 'open')->get();

        $categories = Category::select('id', 'title')->get();

        $latestCompanies = Company::accessFiltered()
            ->select('id', 'company_name')
            ->latest()
            ->take(5)
            ->get();

        return Inertia::render('Lead/Create', compact('pipeline', 'agents', 'stages', 'leadsources', 'categories', 'latestCompanies'));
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

            return ResponseService::successRedirectResponse('lead.show', $lead->id, 'leadStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($lead_id)
    {
        $lead = Lead::findByPermission($lead_id);

        if ($lead->agent_id == Auth::id()) {
            $canEdit = true;
        } elseif (cando('edit-lead-others')) {
            $canEdit = true;
        } else {
            $canEdit = false;
        }

        return Inertia::render('Lead/Show', [
            'leadid' => Inertia::always($lead->id),
            'lead' => fn() => $lead->load([
                'pipeline:id,title',
                'company:id,company_name,phone,pincode,cp_name,email',
                'company.cityState:pincode,district,state',
                'source:id,title',
                'categories:id,title'
            ]),
            'can_edit' => $canEdit,
            'agent' => fn() => $lead->agent()->select('id', 'name')->first(),
            'stage' => fn() => $lead->stage()->select('id', 'title', 'indexno')->first(),
            'notes' => Inertia::lazy(fn() => $lead->notes()->latest()->get()),
            'model_type' => get_class($lead),
            'salesagents' => fn() => User::where('team_id', config('services.ids.teams.sales'))->get(),
            'timeline' => fn() => $lead->timeline()->where('field_name', 'stage_id')->get(),
            'stagelist' => fn() => Stage::select('id', 'pipeline_id', 'indexno', 'title', 'type')->where('pipeline_id', $lead->pipeline_id)->get(),
            'leadsources' => Inertia::lazy(fn() => LeadSource::select('id', 'title')->get()),
            'categories' => Inertia::lazy(fn() => Category::select('id', 'title')->get())
        ]);
    }

    public function agentupdate(Request $request, $lead_id)
    {
        $request->validate([
            'agent_id' => 'required|exists:users,id'
        ]);

        $lead = Lead::findByPermission($lead_id);

        try {
            $lead->update(['agent_id' => $request->input('agent_id')]);
            return ResponseService::successResponse('agentUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function stageupdate(Request $request, $lead_id)
    {
        $request->validate([
            'stage_id' => 'required|exists:stages,id'
        ]);

        $lead = Lead::findByPermission($lead_id);

        try {
            $lead->update(['stage_id' => $request->input('stage_id')]);
            return ResponseService::successResponse('stageUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function typeupdate(Request $request, $lead_id)
    {
        $request->validate([
            'type' => 'required|in:Hot,Warm,Cold'
        ]);

        $lead = Lead::findByPermission($lead_id);

        try {
            $lead->update(['type' => $request->input('type')]);
            return ResponseService::successResponse('typeUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function note(Request $request)
    {
        Lead::findByPermission($request->lead_id);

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
    public function update(Request $request, $lead_id)
    {
        $lead = Lead::findByPermission($lead_id);

        $request->validate([
            'title' => 'required|string|max:50',
            'source_id' => 'required|exists:lead_sources,id',
            'category_ids' => 'required|array',
            'category_ids.*' => 'exists:categories,id',
            'description' => 'required|string|max:250',
        ]);

        try {
            $lead->update([
                'title' => $request->title,
                'source_id' => $request->source_id,
                'description' => $request->description,
            ]);

            $lead->categories()->sync($request->category_ids);

            ResponseService::successResponse('leadUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($lead_id)
    {
        $lead = Lead::findByPermission($lead_id);

        try {
            $lead->delete();
            ResponseService::successResponse('leadDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
