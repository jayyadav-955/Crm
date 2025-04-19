<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Company;
use App\Models\Lead;
use App\Models\Order;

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

    public function index()
    {
        return Inertia::render('Dashboard/Index');
    }
}
