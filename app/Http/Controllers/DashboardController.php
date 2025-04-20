<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Company;
use App\Models\Lead;
use App\Models\Order;
use App\Notifications\UserNotification;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

class DashboardController extends Controller
{
    public function fetch()
    {
        $adminCount = Company::where('client_type', 'Admin')->count();
        $userCount = Company::where('client_type', 'User')->count();
        $resellerCount = Company::where('client_type', 'Reseller')->count();

        $salesCount = Order::where('account_status', 'approved')->sum('total_amount'); // total amount
        $orderCount = Order::count();
        $OutstandingCount = Order::where('account_status', 'approved')->sum('amount_pending');

        $approvedOrders = Order::where('account_status', 'approved');

        $totalAmount = $approvedOrders->sum('total_amount');
        $pendingAmount = $approvedOrders->sum('amount_pending');
        $receivedPayment = $totalAmount - $pendingAmount;
        $leadCount = Lead::where('', '')->count();

        return response()->json([
            'users' => [
                'admins' => $adminCount,
                'users' => $userCount,
                'resellers' => $resellerCount,
            ],
            'sale' => $salesCount,
            'orders' => $orderCount,
            'outstanding' => $OutstandingCount,
            'receivedPayment' => $receivedPayment
        ]);

        return Inertia::render('Dashboard/Index');
    }

    // Notification::send(auth()->user(), new UserNotification([
    //     "title" => "New Appointment",
    //     "description" => "You have a booking at 3 PM.",
    //     "link" => "https://example.com/appointments"
    // ], "yiyu"));

    public function index()
    {
        $user = Auth::user();

        $customerQuery = Company::select('client_type', DB::raw('COUNT(*) as count'))
            ->groupBy('client_type');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $customerQuery->where('account_manager', $user->id);
        }

        $company_count = $customerQuery->get()
            ->pluck('count', 'client_type')
            ->toArray();
        // --------------------------------------------------

        $orderQuery = Order::select('account_status', DB::raw('COUNT(*) as count'));

        if ($user->team_id == config('services.ids.teams.sales')) {
            $orderQuery->whereHas('company', function ($query) use ($user) {
                $query->where('account_manager', $user->id); // or any field relevant to your logic
            });
        }

        $order_count = $orderQuery->where('account_status',)->get();

        return Inertia::render('Dashboard/Index', [
            'company_count' => [
                'admin' => $company_count['Admin'] ?? 0,
                'users' => $company_count['User'] ?? 0,
                'reseller' => $company_count['Reseller'] ?? 0
            ],
            'sales' => [
                'total_w_tax' => $company_count['Admin'] ?? 0,
            ]
        ]);
    }
}
