<?php

namespace App\Http\Controllers;

use App\Models\Target;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Services\ResponseService;

class TargetController extends Controller
{
     public function fetch(Request $request)
     {
         $perPage = $request->input('perpage', 10);
 
         $target = Target::with('assignorUser:id,name', 'assigneeUser:id,name');
 
         return response()->json(paginateResponse($target, $perPage));
     }

    public function index()
    {
        $users = User::get();
        return Inertia::render('Target/Index', compact('users'));
    }

    public function create()
    {
        //
    }

    public function store(Request $request)
    {
        $request->validate([
            'amount' => 'required|numeric',
            'assignee' => 'required|exists:users,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'description' => 'nullable|string|max:1000',

        ]);

        try {
            Target::create([
                'amount' => $request->amount,
                'description' => $request->description,
                'assignor' => auth()->id(),
                'assignee' => $request->assignee,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date
            ]);
            ResponseService::successResponse('targetStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function show(Target $target)
    {
        //
    }

    public function edit(Target $target)
    {
        //
    }

    public function update(Request $request, Target $target)
    {

        $request->validate([
            'amount' => 'required|numeric',
            'assignee' => 'required|exists:users,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'description' => 'nullable|string|max:1000',

        ]);

        try {
            $target->update([
                'amount' => $request->amount,
                'description' => $request->description,
                'assignee' => $request->assignee,
                'start_date' => $request->start_date,
                'end_date' => $request->end_date
            ]);
            ResponseService::successResponse('targetUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function destroy(Target $target)
    {
        try {
            $target->delete();
            ResponseService::successResponse('targetDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
