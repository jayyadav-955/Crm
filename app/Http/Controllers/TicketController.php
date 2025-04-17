<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Lead;
use App\Models\Note;
use App\Models\Ticket;
use App\Models\TicketHelpTopic;
use App\Models\TicketSource;
use App\Models\TicketStage;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;

class TicketController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('permission:list-ticket|create-ticket|edit-ticket|delete-ticket', only: ['index', 'fetch', 'show']),
            new Middleware('permission:create-ticket', only: ['create', 'store']),
            new Middleware('permission:edit-ticket', only: ['agentupdate', 'stageupdate', 'update', 'note']),
            new Middleware('permission:delete-ticket', only: ['destroy']),
        ];
    }
    /**
     * Display a listing of the resource.
     */
    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $tickets = QueryBuilder::for(Ticket::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'ticket_search'),
            ]))
            ->with([
                'helptopic:id,title',
                'company:id,company_name,phone',
                'agent:id,name',
                'stage:id,title',
                'source:id,title',
                'service:id,title',
            ]);

        $user = Auth::user();

        if (cando('list-ticket') && $user->team_id == config('services.ids.teams.sales')) {
            $tickets->whereHas('lead', function ($query) use ($user) {
                $query->where('agent_id', $user->id);
            });
        } elseif (!cando('list-ticket-others')) {
            $tickets->where('agent_id', $user->id);
        }

        return response()->json(paginateResponse($tickets, $perPage));
    }

    public function index()
    {
        return Inertia::render('Ticket/Index');
    }

    public function create()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function edit(Request $request, Ticket $ticket)
    {
        $helptopics = TicketHelpTopic::select('id', 'title')->get();
        $agents = User::where('team_id', config('services.ids.teams.support'))->get();
        $ticketsources = TicketSource::select('id', 'title')->get();
        $categories = Category::select('id', 'title')->get();

        if ($request->filled(['lead', 'service'])) {

            $lead = Lead::with('company.documents')->findOrFail($request->input('lead'));

            $company = $lead->company()->select('id', 'company_name')->first();
            $documents = $lead->company->documents;
            $requiredDocs = [];

            $help_topic_id = config('services.ids.servicehelptopic.' . $request->input('service'));

            if (config('services.ids.service_categories.whatsapp') == $request->input('service')) {
                if (!$documents->contains('document_type', 'gst')) {
                    return ResponseService::warningResponse('Please upload GST document.');
                }
            }

            // SMS requires both GST and DLT
            if (config('services.ids.service_categories.sms') == $request->input('service')) {
                $missingDocs = [];
                if (!$documents->contains('document_type', 'gst')) {
                    $missingDocs[] = 'GST';
                }
                if (!$documents->contains('document_type', 'dlt')) {
                    $missingDocs[] = 'DLT';
                }

                if (!empty($missingDocs)) {
                    return ResponseService::warningResponse('Please upload: ' . implode(', ', $missingDocs));
                }
            }

            $ticket = [
                'lead_id' => $lead->id,
                'company_id' => $lead->company_id,
                'service_id' => $request->input('service'),
                'source_id' => config('services.ids.ticket_sources.lead'),
                'help_topic_id' => $help_topic_id,
                'company' => $company,
            ];
        }

        return Inertia::render('Ticket/Form', compact('ticket', 'helptopics', 'agents', 'ticketsources', 'categories'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'subject' => 'required|string|max:50',
            'description' => 'nullable|string|max:255',
            'agent_id' => 'nullable|exists:users,id',
            'lead_id' => 'nullable|exists:leads,id',
            'company_id' => 'required|exists:companies,id',
            'service_id' => 'required|exists:categories,id',
            'source_id' => 'required|exists:ticket_sources,id',
            'help_topic_id' => 'required|exists:ticket_help_topics,id',
        ]);

        try {
            $initial_stage_id = TicketStage::where('helptopic_id', $request->help_topic_id)
                ->where('type', 'open')
                ->orderBy('indexno', 'asc')
                ->first()?->id;

            Ticket::create([
                'ticketno' => $this->generateTicketNo(),
                'subject' => $request->subject,
                'stage_id' => $initial_stage_id,
                'agent_id' => $request->agent_id,
                'company_id' => $request->company_id,
                'service_id' => $request->service_id,
                'source_id' => $request->source_id,
                'lead_id' => $request->lead_id,
                'help_topic_id' => $request->help_topic_id,
                'created_by' => auth()->id(),
                'description' => $request->description
            ]);

            return ResponseService::successRedirectResponse('ticket.index', null, 'ticketStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    protected function generateTicketNo()
    {
        $year = now()->format('y');
        $week = now()->isoWeek;

        $week = str_pad($week, 2, '0', STR_PAD_LEFT);

        do {
            $random = str_pad(mt_rand(0, 99), 2, '0', STR_PAD_LEFT);
            $ticketNo = "{$year}{$week}{$random}";
        } while (Ticket::where('ticketno', $ticketNo)->exists());

        return $ticketNo;
    }

    /**
     * Display the specified resource.
     */
    public function show(Ticket $ticket)
    {
        return Inertia::render('Ticket/Show', [
            'ticketid' => Inertia::always($ticket->id),
            'ticket' => fn() => $ticket->load([
                'helptopic:id,title',
                'company:id,company_name,phone,pincode,cp_name,email',
                'company.cityState:pincode,district,state',
                'source:id,title',
                'service:id,title'
            ]),
            'agent' => fn() => $ticket->agent()->select('id', 'name')->first(),
            'stage' => fn() => $ticket->stage()->select('id', 'title', 'indexno')->first(),
            'notes' => Inertia::lazy(fn() => $ticket->notes()->latest()->get()),
            'model_type' => get_class($ticket),
            'supportagents' => fn() => User::where('team_id', config('services.ids.teams.support'))->get(),
            'timeline' => fn() => $ticket->timeline()->where('field_name', 'stage_id')->get(),
            'stagelist' => fn() => TicketStage::select('id', 'helptopic_id', 'indexno', 'title', 'type')->where('helptopic_id', $ticket->help_topic_id)->get()
        ]);
    }

    public function agentupdate(Request $request, $ticketid)
    {
        $request->validate([
            'agent_id' => 'required|exists:users,id'
        ]);
        $ticketid = Ticket::findOrFail($ticketid);
        // if (!$ticket->permissions['canReassign']) {
        //     abort(403);
        // }
        try {
            $ticketid->update(['agent_id' => $request->input('agent_id')]);
            return ResponseService::successResponse('agentUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function stageupdate(Request $request, $ticketid)
    {
        $request->validate([
            'stage_id' => 'required|exists:ticket_stages,id'
        ]);
        $ticket = Ticket::findOrFail($ticketid);
        // if (!$ticket->permissions['canReassign']) {
        //     abort(403);
        // }
        try {
            $ticket->update(['stage_id' => $request->input('stage_id')]);
            return ResponseService::successResponse('stageUpdated');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function note(Request $request)
    {
        $request->validate([
            'id' => 'nullable|exists:notes,id',
            'ticket_id' => 'required|exists:tickets,id',
            'title' => 'required|max:50',
            'description' => 'required|string|max:1000',
        ]);

        try {
            Note::updateOrCreate(
                [
                    'id' => $request->id,
                    'model_type' => Ticket::class,
                    'model_id' => $request->ticket_id,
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
    public function update(Request $request, Ticket $ticket)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Ticket $ticket)
    {
        //
    }
}
