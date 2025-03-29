<?php

namespace App\Http\Controllers;

use App\Models\LeadSource;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeadSourceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $leadSources = LeadSource::get();
        return Inertia::render('configuration/LeadSource', compact('leadSources'));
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
            LeadSource::create($request->all());
            ResponseService::successResponse('leadsourceStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, LeadSource $leadsource)
    {
        $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            $leadsource->update($request->all());
            ResponseService::successResponse('leadsourceUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(LeadSource $leadSource)
    {
        try {
            $leadSource->delete();
            ResponseService::successResponse('leadsourceDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
