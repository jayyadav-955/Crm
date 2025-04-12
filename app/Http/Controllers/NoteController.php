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

        $notes = Note::whereNull('model_type')->where('user_id', Auth::id())->where('pinned', 0)->orderBy('id', 'desc');

        return response()->json(paginateResponse($notes, $perPage));
    }

    public function index()
    {
        $pinnedNotes = Note::whereNull('model_type')
            ->where('user_id', Auth::id())
            ->where('pinned', 1)
            ->orderBy('id', 'desc')
            ->get();

        return Inertia::render('Notes/Index', compact('pinnedNotes'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:50',
            'description' => 'required|string|max:1000',
            'pinned' => 'boolean',
        ]);

        try {
            Note::create([
                'title' => $request->title,
                'description' => $request->description,
                'user_id' => auth()->id(),
                'pinned' => 0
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

    public function pin($note_id)
    {
        $note = Note::where('user_id', Auth::id())
            ->findOrFail($note_id);

        $note->update([
            'pinned' => !$note->pinned,
        ]);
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
