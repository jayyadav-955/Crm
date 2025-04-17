<?php

namespace App\Http\Controllers;

use App\Models\FcmToken;
use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Services\FirebaseNotificationService;
use App\Services\ResponseService;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    public function fetch(Request $request, $task_type)
    {
        $perPage = $request->input('perpage', 12);

        $tasks = Task::with('assignorUser:id,name', 'assigneeUser:id,name')
            ->when($task_type == 'assignor', function ($query) {
                return $query->where('assignor', auth()->id());
            })
            ->when($task_type == 'assignee', function ($query) {
                return $query->where('assignee', auth()->id());
            });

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
                'status' => $request->status,
            ]);

            // $deviceToken = FcmToken::where('user_id', $request->assignee)->first()?->device_token;

            // if ($deviceToken) {
            //     $title = "New Booking Received";
            //     $body = "A new booking has been created for";

            //     // Send Firebase notification
            //     $fnotice = new FirebaseNotificationService();

            //     $fnotice->sendNotification($deviceToken, $title, $body);
            // }

            ResponseService::successResponse('taskStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function update(Request $request, Task $task)
    {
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

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        try {
            $task->delete();
            ResponseService::successResponse('TaskDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
