<?php

namespace App\Http\Controllers;

use App\Models\Target;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class TargetController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('permission:list-target|create-target|edit-target|delete-target', only: ['fetch', 'index']),
            new Middleware('permission:create-target', only: ['store']),
            new Middleware('permission:edit-target', only: ['update']),
            new Middleware('permission:delete-target', only: ['destroy'])
        ];
    }

    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $target = QueryBuilder::for(Target::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search'),
                AllowedFilter::exact('assignee', 'assignee'),
            ]))
            ->with([
                'assignorUser:id,name',
                'assigneeUser:id,name'
            ]);

        if (!cando('list-target-others')) {
            $target->where('assignor', auth()->id());
        }

        $appends = ['achieved_amount'];

        return response()->json(paginateResponse($target, $perPage, $appends));
    }

    public function index()
    {
        $users = User::where('team_id', config('services.ids.teams.sales'))->get();
        return Inertia::render('Target/Index', compact('users'));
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

        $overlapping = Target::where('assignee', $request->assignee)
            ->where(function ($query) use ($request) {
                $query->whereBetween('start_date', [$request->start_date, $request->end_date])
                    ->orWhereBetween('end_date', [$request->start_date, $request->end_date])
                    ->orWhere(function ($q) use ($request) {
                        $q->where('start_date', '<=', $request->start_date)
                            ->where('end_date', '>=', $request->end_date);
                    });
            })
            ->exists();

        if ($overlapping) {
            return ResponseService::warningResponse("The target dates overlap with an existing target for this assignee.");
        }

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

    public function update(Request $request, Target $target)
    {
        $request->validate([
            'amount' => 'required|numeric',
            'assignee' => 'required|exists:users,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'description' => 'nullable|string|max:1000',

        ]);

        $overlapping = Target::where('assignee', $request->assignee)
            ->where('id', '!=', $target->id)
            ->where(function ($query) use ($request) {
                $query->whereBetween('start_date', [$request->start_date, $request->end_date])
                    ->orWhereBetween('end_date', [$request->start_date, $request->end_date])
                    ->orWhere(function ($q) use ($request) {
                        $q->where('start_date', '<=', $request->start_date)
                            ->where('end_date', '>=', $request->end_date);
                    });
            })
            ->exists();

        if ($overlapping) {
            return ResponseService::warningResponse("The target dates overlap with an existing target for this assignee.");
        }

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
