<?php

namespace App\Http\Controllers;
use App\Models\companyjourney;
use App\Models\MeetingM;
use App\Models\NewnotesM;
use App\Models\NewSalesCrmM;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\ResponseService;
use Spatie\QueryBuilder\QueryBuilder;

class Newcompanyoverview extends Controller
{
    public function index($id)
    {
        try {

            $users = User::get();
            $details = NewSalesCrmM::find($id);
            $initialJourney = companyjourney::where("company_id", $id)->first();
            $initialNotes = NewnotesM::where("company_id", $id)->get();
            $initialMeetings = MeetingM::where("company_id", $id)->get();
            return Inertia::render('Newcompanyoverview/Index', compact('users', 'details', 'initialJourney', 'initialNotes', 'initialMeetings'));
        } catch (Exception $e) {
            logger()->error('Error fetching company overview: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        } catch (Exception $e) {
            logger()->error('Error fetching company overview: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }

    }
    public function Journyupdate(Request $request, companyjourney $company)
    {
        // $company=companyjourney::findOrFail($company->id);
        try {
            $company->update([
                'journey' => $request->journey,
                 'user_id' => auth()->id(),
                'updated_at' => now(),
            ]);
           
            return ResponseService::successResponse('journy updated successfully.');
        } catch (\Exception $e) {
            logger()->error('Error updating comapny journy: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }

    }

    public function companynotes(Request $request, NewSalesCrmM $company)
    {
        try {
            $request->validate([
                'title' => 'required|string|max:100',
                'description' => 'required|string',
            ]);

            $note = NewnotesM::create([
                'company_id' => $company->id,
                'user_id'=>auth()->id(),
                'title' => $request->title,
                'description' => $request->description,
                'created_at' => now(),
                'updated_at' => null,
            ]);

            return ResponseService::successResponse('Note created successfully.', $note);
        } catch (Exception $e) {
            logger()->error('Error creating note: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }
    }

    public function destroy(NewnotesM $noteid)
    {
        try {
            $noteid->delete();
            return ResponseService::successResponse('Note deleted successfully.');
        } catch (Exception $e) {
            logger()->error('Error deleting note: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }
    }

    public function notesupdate(Request $request, NewnotesM $noteid)
    {
        try {
            $request->validate([
                'title' => 'required|string|max:100',
                'description' => 'required|string',
            ]);

            $noteid->update([
                'title' => $request->title,
                'description' => $request->description,
                'updated_at' => now(),
            ]);

            return ResponseService::successResponse('Note updated successfully.', $noteid);
        } catch (Exception $e) {
            logger()->error('Error updating note: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }
    }


    //Store new meeting
    public function storeMeeting(Request $request,$company)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'date' => 'required|date',
            'time' => 'required|date_format:H:i',
            'attendee_name' => 'required|string|max:255',
            'attendee_title' => 'nullable|string|max:255',
            'meeting_type' => 'required|string|max:50',
        ]);

    try {
        MeetingM::create([
            'company_id' => $company,
            'user_id' => auth()->id(),
            'title' => $request->title,
            'date' => $request->date,
            'time' => $request->time,
            'attendee_name' => $request->attendee_name,
            'attendee_title' => $request->attendee_title,
            'meeting_type' => $request->meeting_type,
            'created_at' => now(),
            'updated_at'=>null,
        ]);

            return ResponseService::successResponse('Meeting created successfully.');
        } catch (\Exception $e) {
            logger()->error('Error creating meeting: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }
    }


    public function deletemeeting(MeetingM $meeting){
        

        try{
            $meeting->delete();
        return ResponseService::successResponse('Meeting deleted successfully.');
        } catch (Exception $e) {
            logger()->error('Error deleting meeting: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }
    }

}
