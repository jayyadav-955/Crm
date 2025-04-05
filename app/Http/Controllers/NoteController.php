<?php

namespace App\Http\Controllers;

use App\Models\Note;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class NoteController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 12);

        $notes = Note::whereNull('model_type')->where('user_id',Auth::id())->orderBy('id', 'desc');

        return response()->json(paginateResponse($notes, $perPage));
    }

    public function index()
    {
        return Inertia::render('Notes/Index');
    }

    public function store(Request $request)
    {
        $request->validate([
            'model_type' => [
                'nullable',
                'string',
                function ($attribute, $value, $fail) {
                    $allowedModels = [
                        \App\Models\Lead::class
                    ];

                    if (!in_array($value, $allowedModels)) {
                        $fail("The selected $attribute is invalid.");
                    }
                }
            ],
            'model_id' => [
                'nullable',
                'integer',
                function ($attribute, $value, $fail) use ($request) {
                    if (!class_exists($request->model_type)) {
                        $fail("Invalid model type.");
                        return;
                    }

                    $modelClass = $request->model_type;
                    if (!$modelClass::where('id', $value)->exists()) {
                        $fail("The selected $attribute does not exist.");
                    }
                }
            ],
            'title' => 'required|max:50',
            'description' => 'required|string|max:1000',
            'pinned' => 'boolean',
        ]);

        try {
            Note::create([
                'model_type' => $request->model_type,
                'model_id' => $request->model_id,
                'title' => $request->title,
                'description' => $request->description,
                'user_id' => auth()->id(),
                'pinned' => $request->pinned
            ]);
            ResponseService::successResponse('noteStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Note $note)
    {
        $request->validate([
            'title' => 'required|max:50',
            'description' => 'required|string|max:1000',
            'pinned' => 'boolean',
        ]);

        try {
            $note->update([
                'title' => $request->title,
                'description' => $request->description,
                'pinned' => $request->pinned
            ]);
            ResponseService::successResponse('noteUpdate');

        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Note $note)
    {
        try {
            $note->delete();
            ResponseService::successResponse('noteDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
