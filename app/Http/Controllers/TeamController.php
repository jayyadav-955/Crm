<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TeamController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $teams = Team::get();
        return Inertia::render('configuration/Team', compact('teams'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|max:50|unique:teams,slug',
            'slug' => 'required|max:50|unique:teams,slug'
        ]);

        try {
            Team::create($request->all());
            ResponseService::successResponse('teamStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Team $team)
    {
        $request->validate([
            'name' => 'required|max:50|unique:teams,name,' . $team->id,
            'slug' => 'required|max:50|unique:teams,slug,' . $team->id
        ]);

        try {
            $team->update($request->all());
            return ResponseService::successResponse('teamUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Team $team)
    {
        try {
            $team->delete();
            ResponseService::successResponse('teamDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
