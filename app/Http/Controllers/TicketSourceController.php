<?php

namespace App\Http\Controllers;

use App\Models\TicketSource;
use Illuminate\Http\Request;
use App\Services\ResponseService;
use Inertia\Inertia;



class TicketSourceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $ticketSources = TicketSource::get();
        return Inertia::render('configuration/TicketSource', compact('ticketSources'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            TicketSource::create($request->all());
            ResponseService::successResponse('ticketsourceStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, TicketSource $ticketSource)
    {
         $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            $ticketSource->update($request->all());
            ResponseService::successResponse('ticketsourceUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(TicketSource $ticketSource)
    {
        try {
            $ticketSource->delete();
            ResponseService::successResponse('ticketsourceDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
