<?php

namespace App\Http\Controllers;

use App\Models\NewnotesM;
use App\Models\User;
use DB;
use Illuminate\Http\Request;
use Inertia\Inertia;

class Newreport extends Controller
{
    public function index()
    {
        $users = User::get();
        $weekData = $this->getLeadsData('week');
        $monthData = $this->getLeadsData('month');
        
        // Prepare dashboard data
        $dashboardData = [
            'week' => $weekData,
            'month' => $monthData
        ];
        
        return Inertia::render('Newsalesreport/Newreport', compact('users', 'dashboardData'));
    }

    private function getLeadsData($period)
    {
        // Set date range based on period
        if ($period === 'week') {
            $dateFrom = now()->subDays(7);
        } else { // month
            $dateFrom = now()->subDays(30);
        }
        
        // Get total leads for the period
        $totalLeads = DB::table('newsales_crm')
            ->where('created_at', '>=', $dateFrom)
            ->count();
        
        $inProgressLeads = DB::table('company_journey')
            ->join('newsales_crm', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', 'in_progress')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->count();
        
        $completed = DB::table('company_journey')
            ->join('newsales_crm', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', 'completed')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->count();
        
        $dropped = DB::table('company_journey')
            ->join('newsales_crm', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', 'dropped')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->count();
        
        $interested = DB::table('company_journey')
            ->join('newsales_crm', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', 'interested')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->count();
            // Calculate total revenue from completed leads
         $totalrevenue= DB::table('newsales_crm')
            ->where('created_at', '>=', $dateFrom)
            ->sum('revenue');
        $totalsuccessRevenue = DB::table('newsales_crm')
        ->join('company_journey', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', '=', 'completed')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->sum('revenue');

        $totalin_progress = DB::table('newsales_crm')
        ->join('company_journey', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', '=', 'in_progress')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->sum('revenue');
        $droprevenue = DB::table('newsales_crm')
        ->join('company_journey', 'newsales_crm.id', '=', 'company_journey.company_id')
            ->where('company_journey.journey', '=', 'dropped')
            ->where('newsales_crm.created_at', '>=', $dateFrom)
            ->sum('revenue');
       
        
        return [
            'totalLeads' => $totalLeads,
            'inProgress' => $inProgressLeads,
            'completed' => $completed,
            'dropped' => $dropped,
            'interested' => $interested,
            'successRevenue'=> $totalsuccessRevenue,
            'revanue' => $totalrevenue,
            'inprogressRevenue' => $totalin_progress,
            'dropRevenue' => $droprevenue, // Assuming you want to return dropped revenue
        ];
    }

    public function getDashboardData(Request $request)
    {
        $period = $request->get('period', 'week'); // default to week
        $data = $this->getLeadsData($period);
        
        return response()->json($data);
    }

    public function create()
    {
       
        return view('newreport.create');
    }



  public function notesdata($companyId)
{
    $data = NewnotesM::where('company_id', $companyId)->get();
    return response()->json($data);
}

        
}