<?php

namespace App\Http\Controllers;

use App\Models\FcmToken;
use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Services\FirebaseNotificationService;
use App\Services\ResponseService;
use Illuminate\Routing\Controllers\HasMiddleware;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;
use Illuminate\Routing\Controllers\Middleware;

class TaskController extends Controller implements HasMiddleware
{
    /**
     * Display a listing of the resource.
     */

    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('permission:list-task|create-task|edit-task|delete-task', only: ['index', 'fetch']),
            new Middleware('permission:create-task', only: ['store']),
            new Middleware('permission:edit-task', only: ['update', 'updateStatus']),
            new Middleware('permission:delete-task', only: ['destroy']),
        ];
    }

    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 12);

        $tasks = QueryBuilder::for(Task::with('assignorUser:id,name', 'assigneeUser:id,name'))
            ->allowedFilters(array_merge([
                AllowedFilter::partial('search'),
                AllowedFilter::callback('task_view', function ($query, $value) {
                    if ($value === 'assignedbyme') {
                        $query->where('assignor', auth()->id());
                    } elseif ($value === 'assignedtome') {
                        $query->where('assignee', auth()->id());
                    }
                }),
                AllowedFilter::callback('from', function ($query, $value) {
                    $query->whereDate('created_at', '>=', $value);
                }),
                AllowedFilter::callback('to', function ($query, $value) {
                    $query->whereDate('created_at', '<=', $value);
                }),
            ]));

        // #TODOM === Manage this for Management Level

        return response()->json(paginateResponse($tasks, $perPage));
    }

    public function index()
    {
        $users = User::get();
        return Inertia::render('Task/Index', compact('users'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:50',
            'description' => 'nullable|string|max:1000',
            'assignee' => 'nullable|exists:users,id',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time',
        ]);

        try {
            Task::create([
                'title' => $request->title,
                'description' => $request->description,
                'assignor' => auth()->id(),
                'assignee' => $request->assignee,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'status' => 'pending'
            ]);

            $deviceToken = FcmToken::where('user_id', $request->assignee)->pluck('device_token')->toArray();

            if (!empty($deviceToken)) {
                $title = "New Task Assigned";
                $body = $request->title;

                $fnotice = new FirebaseNotificationService();
                $fnotice->sendMultiNotification($deviceToken, $title, $body);
            }

            ResponseService::successResponse('taskStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function update(Request $request, Task $task)
    {
        if (auth()->id() !== $task->assignor) {
            ResponseService::warningResponse('Unauthorized to update this task.');
        }

        $request->validate([
            'title' => 'required|max:50',
            'description' => 'nullable|string|max:1000',
            'assignee' => 'nullable|exists:users,id',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after:start_time'
        ]);

        try {
            $task->update([
                'title' => $request->title,
                'description' => $request->description,
                'assignee' => $request->assignee,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'status' => $request->status,
            ]);

            ResponseService::successResponse('taskUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function updateStatus(Request $request, $task_id)
    {
        if (auth()->id() != $request->assignee && auth()->id() != $request->assignor) {
            ResponseService::warningResponse('Unauthorized to update this task.');
        }

        $request->validate([
            'status' => 'required'
        ]);

        $task = Task::findOrFail($task_id);

        try {
            $task->update(['status' => $request->input('status')]);
            return ResponseService::successResponse('taskUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        try {
            if (auth()->id() !== $task->assignor) {
                ResponseService::warningResponse('Unauthorized to update this task.');
            }
            $task->delete();
            ResponseService::successResponse('taskDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
