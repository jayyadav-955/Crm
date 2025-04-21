<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Company;
use App\Models\Lead;
use App\Models\Order;
use App\Models\OrderItems;
use App\Models\Task;
use App\Notifications\UserNotification;
use Carbon\Carbon;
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

        $salesCount = Order::where('accounts_status', 'approved')->sum('total_amount'); // total amount
        $orderCount = Order::count();
        $OutstandingCount = Order::where('accounts_status', 'approved')->sum('amount_pending');

        $approvedOrders = Order::where('accounts_status', 'approved');

        $totalAmount = $approvedOrders->sum('total_amount');
        $pendingAmount = $approvedOrders->sum('amount_pending');
        $receivedPayment = $totalAmount - $pendingAmount;

        // $leadCount = Lead::where('', '')->count();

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

        $company_count = $this->getCompanyCount($user);
        $orderStats = $this->getOrderStats($user);
        $paymentSums = $this->getPaymentSums($user);
        $taxAmount = $this->getTaxAmount($user);

        return Inertia::render('Dashboard/Index', [
            'company_count' => [
                'total' => array_sum($company_count),
                'admin' => $company_count['Admin'] ?? 0,
                'users' => $company_count['User'] ?? 0,
                'reseller' => $company_count['Reseller'] ?? 0
            ],
            'sales' => [
                'total_orders' => array_sum(array_column($orderStats, 'count')),
                'total_amount' => array_sum(array_column($orderStats, 'amount')),

                'pending_count' => $orderStats['pending']['count'] ?? 0,
                'pending_amount' => $orderStats['pending']['amount'] ?? 0,

                'approved_count' => $orderStats['approved']['count'] ?? 0,
                'approved_amount' => $orderStats['approved']['amount'] ?? 0,

                'outstanding_payment' => $paymentSums['outstanding'],
                'received_payment' => $paymentSums['received'],

                'tax_amount' => $taxAmount
            ],
            'hotLeads' => $this->hotLeads($user),
            'todaysTasks' => $this->todaysTasks($user),

            'topClients' => $this->getTopClients($user),

            'categorySummary' => $this->categorySummary($user),

            'weeklyRevenueSummary' => $this->weeklyRevenueSummary($user),
        ]);
    }

    protected function getCompanyCount($user)
    {
        $query = Company::select('client_type', DB::raw('COUNT(*) as count'))->groupBy('client_type');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->where('account_manager', $user->id);
        }

        return $query->get()->pluck('count', 'client_type')->toArray();
    }

    protected function getOrderStats($user)
    {
        $query = Order::query();

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->whereHas('company', function ($q) use ($user) {
                $q->where('account_manager', $user->id);
            });
        }

        return $query->select(
            'accounts_status',
            DB::raw('COUNT(*) as count'),
            DB::raw('SUM(total_amount) as amount')
        )
            ->groupBy('accounts_status')
            ->get()
            ->mapWithKeys(function ($item) {
                return [
                    $item->accounts_status => [
                        'count' => (int) $item->count,
                        'amount' => (float) $item->amount,
                    ]
                ];
            })->toArray();
    }

    protected function categorySummary($user)
    {
        return OrderItems::whereHas('order', function ($query) use ($user) {
            $query->where('accounts_status', 'approved');

            if ($user->team_id == config('services.ids.teams.sales')) {
                $query->whereHas('company', function ($q) use ($user) {
                    $q->where('account_manager', $user->id);
                });
            }
        })
            ->join('services', 'order_items.service_id', '=', 'services.id')
            ->join('categories', 'services.category_id', '=', 'categories.id')
            ->selectRaw('categories.title as category_name, SUM(order_items.total_amount) as total_sale')
            ->groupBy('categories.title')
            ->pluck('total_sale', 'category_name'); // returns [category_name => total_sale]
    }

    protected function weeklyRevenueSummary($user)
    {
        $weeklyData = OrderItems::whereHas('order', function ($query) use ($user) {
            $query->where('accounts_status', 'approved');

            if ($user->team_id == config('services.ids.teams.sales')) {
                $query->whereHas('company', function ($q) use ($user) {
                    $q->where('account_manager', $user->id);
                });
            }
        })
            ->join('services', 'order_items.service_id', '=', 'services.id')
            ->join('categories', 'services.category_id', '=', 'categories.id')
            ->selectRaw('
            DAYNAME(order_items.created_at) as weekday,
            categories.title as category_name, 
            SUM(order_items.total_amount) as total_sale')
            ->groupBy('weekday', 'categories.title')
            ->orderByRaw('FIELD(weekday, "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")')
            ->get()
            ->groupBy('weekday')
            ->map(function ($dayData) {
                return $dayData->mapWithKeys(function ($item) {
                    return [$item->category_name => (float) $item->total_sale];
                });
            });

        // Format data in the structure needed for the chart
        $formattedData = [];
        $weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        foreach ($weekdays as $weekday) {
            $dayData = $weeklyData->get($weekday, []);
            $formattedData[] = [
                'weekday' => substr($weekday, 0, 3), // Get the first 3 characters of the weekday
                'SMS' => $dayData['SMS'] ?? 0,  // Set default value to 0 if the category doesn't exist for that day
                'Voice' => $dayData['Voice'] ?? 0,
                'WhatsApp' => $dayData['WhatsApp'] ?? 0,
            ];
        }

        return $formattedData;
    }


    protected function getPaymentSums($user)
    {
        $query = Order::where('accounts_status', 'approved');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->whereHas('company', function ($q) use ($user) {
                $q->where('account_manager', $user->id);
            });
        }

        $data = $query->selectRaw('SUM(amount_pending) as total_pending, SUM(total_amount) as total_amount')->first();

        $pending = (float) ($data->total_pending ?? 0);
        $received = (float) (($data->total_amount ?? 0) - $pending);

        return [
            'outstanding' => $pending,
            'received' => $received
        ];
    }

    protected function getTopClients($user)
    {
        $query = Order::where('accounts_status', 'approved');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->whereHas('company', function ($q) use ($user) {
                $q->where('account_manager', $user->id);
            });
        }

        $topClients = $query->selectRaw('company_id, SUM(total_amount) as total_amount')
            ->with('company:id,company_name,cp_name')
            ->groupBy('company_id')
            ->orderByDesc('total_amount')
            ->limit(5)
            ->get();

        // Map the result to include company name
        return $topClients->map(function ($item) {
            return [
                'company_id'   => $item->company_id,
                'name' => $item->company->company_name ?? 'N/A',
                'cp_name' => $item->company->cp_name ?? 'N/A',
                'total_amount' => $item->total_amount,
            ];
        });
    }

    protected function hotLeads($user)
    {
        $leads = Lead::whereHas('stage', function ($query) {
            $query->where('type', 'open');
        })
            ->with([
                'company:id,company_name',
                'stage:id,title',
            ])
            ->where('type', 'Hot')
            ->where('agent_id', $user->id)
            ->get(['id', 'company_id', 'stage_id']);

        return $leads->map(function ($lead) {
            return [
                'lead_id' => $lead->id,
                'company_name' => $lead->company->company_name ?? null,
                'stage' => $lead->stage->title ?? null,
            ];
        });
    }

    protected function todaysTasks($user)
    {
        return Task::where('assignee', $user->id)
            ->where('start_time', '>=', Carbon::now()->startOfDay())
            ->get(['title', 'start_time', 'end_time', 'status']);
    }

    protected function getTaxAmount($user)
    {
        return OrderItems::whereHas('order', function ($query) use ($user) {
            $query->where('accounts_status', 'approved');

            if ($user->team_id == config('services.ids.teams.sales')) {
                $query->whereHas('company', function ($q) use ($user) {
                    $q->where('account_manager', $user->id);
                });
            }
        })
            ->where('tax_percent', '!=', 0)
            ->selectRaw('SUM((total_amount * tax_percent) / 100) as tax_total')
            ->value('tax_total') ?? 0;
    }
}

// $orderItemData = OrderItems::selectRaw("
//         DAYOFWEEK(orders.created_at) as weekday,
//         services.title as service,
//         SUM(order_items.total_amount) as total
//     ")
//     ->join('orders', 'order_items.order_id', '=', 'orders.id')
//     ->join('services', 'order_items.service_id', '=', 'services.id')
//     ->where('orders.accounts_status', 'approved')
//     ->whereDate('orders.created_at', '>=', Carbon::now()->startOfWeek())
//     ->groupBy(DB::raw('DAYOFWEEK(orders.created_at)'), 'services.title')
//     ->get();

// $weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thrs', 'Fri', 'Sat'];
// $services = ['SMS', 'Voice', 'WhatsApp'];

// $salesDataWk = collect(range(1, 7))->map(function ($day) use ($weekdays, $services, $orderItemData) {
//     $data = ['weekday' => $weekdays[$day - 1]];

//     foreach ($services as $service) {
//         $total = $orderItemData->firstWhere(
//             fn($item) =>
//             $item->weekday == $day && strtolower($item->service) == strtolower($service)
//         )?->total ?? 0;

//         $data[$service] = (float) $total;
//     }

//     return $data;
// })->toArray();
