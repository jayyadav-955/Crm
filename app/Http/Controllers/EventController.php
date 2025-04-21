<?php

namespace App\Http\Controllers;

use App\Models\Event;   
use Illuminate\Http\Request;
use App\Services\ResponseService;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
class EventController extends Controller
{
    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 30);

        $events = Event::whereNull('lead_id')->where('user_id',Auth::id())->orderBy('start_time', 'asc');

        return response()->json(paginateResponse($events, $perPage));
    }
    public function index()
    {
        $events = Event::get();
        return Inertia::render('Calendar/Index', compact('events'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
       
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:50',
            'date'=> 'required|date',
            'start_time' => 'required|date_format:H:i:s',
            'end_time' => 'required|date_format:H:i:s|after:start_time',
            'agenda'=>'required|max:250',
            'type'=> 'string',
            'location'=> 'nullable',
            'is_online'=> 'boolean',
            'meet_link' =>'nullable'
        ]);

        try {
            Event::create([
                'title' => $request->title,
                'agenda' => $request->agenda,
                'user_id' => auth()->id(),
                'date' =>$request->date,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'type' => $request->type,
                'location' => $request->location,
                'is_online' => $request->is_online,
                'meet_link' => $request->meet_link,

            ]);

            ResponseService::successResponse('eventStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }


    public function show(Event $event)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Event $event)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $eventid)
    {
        $event= Event::findOrFail($eventid);
        $request->validate([
            'title' => 'required|max:50',
            'date'=> 'required|date',
            'start_time' => 'required|date_format:H:i:s',
            'end_time' => 'required|date_format:H:i:s|after:start_time',
            'agenda'=>'required|max:250',
            'type'=> 'string',
            'location'=> 'nullable',
            'is_online'=> 'boolean',
            'meet_link' =>'nullable'
        ]);

        try {
            $event->update([
                'title' => $request->title,
                'agenda' => $request->agenda,
                'user_id' => auth()->id(),
                'date' =>$request->date,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'type' => $request->type,
                'location' => $request->location,
                'is_online' => $request->is_online,
                'meet_link' => $request->meet_link,
            ]);

            ResponseService::successResponse('eventUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($eventid)
    {
        $event= Event::findOrFail($eventid);

        try {
            $event->delete();
            ResponseService::successResponse('eventDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
