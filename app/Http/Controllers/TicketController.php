<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Lead;
use App\Models\Ticket;
use App\Models\TicketHelpTopic;
use App\Models\TicketSource;
use App\Models\TicketStage;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TicketController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $helptopics = TicketHelpTopic::select('id', 'title')->get();

        $agents = User::where('team_id', config('services.teams.sales_team_id'))->get();

        $ticketsources = TicketSource::select('id', 'title')->get();
        // $stages = TicketStage::select('id', 'pipeline_id', 'title', 'type')->where('pipeline_id', $pipeline->id)->where('type', 'open')->get();

        $categories = Category::select('id', 'title')->get();

        return Inertia::render('Ticket/Form', compact('helptopics', 'agents', 'ticketsources', 'categories'));
    }

    public function leadtoticket($lead_id)
    {
        $lead = Lead::findOrFail($lead_id);

        $helptopics = TicketHelpTopic::select('id', 'title')->get();

        $agents = User::where('team_id', config('services.teams.sales_team_id'))->get();

        $ticketsources = TicketSource::select('id', 'title')->get();

        $categories = Category::select('id', 'title')->get();

        $ticket = [
            'company_id' => $lead->company_id,
            'service_id' => $lead->company_name ?? '',
            'source_id' => $lead->company_name ?? '',
            'lead_id' => $lead->id ?? '',
            'help_topic_id' => $lead->company_name ?? '',
            'created_by' => $lead->company_name ?? '',
            'description' => $lead->company_name ?? '',
        ];

        return Inertia::render('Ticket/Form', compact('lead', 'helptopics', 'agents', 'ticketsources', 'categories'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Ticket $ticket)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Ticket $ticket)
    {
        //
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
