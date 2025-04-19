<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\FcmToken;
use App\Models\Task;

use Inertia\Inertia;
use App\Models\User;
use App\Models\Event;
use App\Models\Company;
use App\Models\Lead;
use App\Models\Order;
use App\Models\Target;
use Illuminate\Support\Facades\Auth;



use App\Services\FirebaseNotificationService;
use App\Services\ResponseService;

class DashboardController extends Controller
{
    public function index()
    {
        $adminCount = Company::where('client_type', 'Admin')->count();
        $userCount = Company::where('client_type', 'User')->count();
        $resellerCount = Company::where('client_type', 'Reseller')->count();

        $salesCount = Order::where('account_status', 'approved')->sum('total_amount');// total amount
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
            'receivedPayment'=>$receivedPayment
        ]);
    }

}
