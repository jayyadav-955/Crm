<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Company;
use App\Models\Event;
use App\Models\Lead;
use App\Models\Order;
use App\Models\OrderItems;
use App\Models\Target;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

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

    public function index()
    {

        $user = Auth::user();
        $sales_user = (object) ['id' => 0];
        $from = request()->header('X-From-Date') ?? now()->startOfMonth()->toDateString();
        $to = request()->header('X-To-Date') ?? now()->toDateString();

        $sales_from = request()->header('X-Sales-From-Date') ?? now()->startOfMonth()->toDateString();
        $sales_to = request()->header('X-Sales-To-Date') ?? now()->toDateString();

        $selectedUser = request()->header('X-Selected-User');

        $selectedSalesUser = request()->header('X-Selected-sales-User');

        if (cando('dashboard-all')) {
            $salesAgents = User::where('team_id', config('services.ids.teams.sales'))->get();

            if ($selectedUser != 0) {
                $user = User::find($selectedUser);
            }

            if ($selectedSalesUser != 0 && $selectedSalesUser != null) {
                $sales_user = User::find($selectedSalesUser);
            }
        }


        $dateRange = [
            'from' => $from,
            'to' => $to
        ];

        // will be used for management only
        $salesDateRange = [
            'sales_from' => $sales_from,
            'sales_to' => $sales_to
        ];

        $company_count = $this->getCompanyCount($user);
        $orderStats = $this->getOrderStats($user, $dateRange);
        $paymentSums = $this->getPaymentSums($user, $dateRange);

        $taxAmount = $this->getTaxAmount($user, $dateRange);

        if ($user->team_id == config('services.ids.teams.accounts')) {

            return Inertia::render('Dashboard/Accounts', [
                'dateRange' => $dateRange,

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

                'categorySummary' => $this->categorySummary($user, $dateRange),

                'weeklyRevenueSummary' => $this->weeklyRevenueSummary($user),

                'monthlyRevenueSummary' => $this->monthlyRevenueSummary($user),

                'todaysEvents' => $this->todaysEvents($user),

                'pendingTranscations' => $this->pendingTranscations()
            ]);
        }

        if ($user->team_id == config('services.ids.teams.management')) {

            return Inertia::render('Dashboard/Admin/Index', [
                'salesAgents' => $salesAgents ?? null,
                'dateRange' => $dateRange,
                'salesDateRange' => $salesDateRange,
                'company_count' => [
                    'total' => array_sum($company_count),
                    'admin' => $company_count['Admin'] ?? 0,
                    'users' => $company_count['User'] ?? 0,
                    'reseller' => $company_count['Reseller'] ?? 0
                ],
                'sales' => [
                    'total_orders' => array_sum(array_column($orderStats, 'count')),
                    'total_amount' => array_sum(array_column($orderStats, 'amount')),

                    'new_sale' => array_sum(array_column($orderStats, 'new_sale')),
                    'renewal' => array_sum(array_column($orderStats, 'renewal')),

                    'pending_count' => $orderStats['pending']['count'] ?? 0,
                    'pending_amount' => $orderStats['pending']['amount'] ?? 0,

                    'approved_count' => $orderStats['approved']['count'] ?? 0,
                    'approved_amount' => $orderStats['approved']['amount'] ?? 0,

                    'outstanding_payment' => $paymentSums['outstanding'],
                    'received_payment' => $paymentSums['received'],

                    'tax_amount' => $this->getTaxAmount($user, $dateRange)
                ],
                'hotLeads' => $this->hotLeads($user),
                'todaysTasks' => $this->todaysTasks($user),

                'topClients' => $this->getTopClients($user),

                'categorySummary' => $this->categorySummary($user, $dateRange),

                'weeklyRevenueSummary' => $this->weeklyRevenueSummary($user),

                'monthlyRevenueSummary' => $this->monthlyRevenueSummary($user),

                'targetAchievement' => $this->targetAchievement($user),

                'todaysEvents' => $this->todaysEvents($user),

                'allUserStatistics' => $this->userStatistics($salesDateRange, $sales_user),

                'latestPurchase' => $this->latestPurchases(),

                'topSalesExecutives' => $this->topSalesExecutives()
            ]);
        }


        return Inertia::render('Dashboard/Index', [
            'salesAgents' => $salesAgents ?? null,
            'dateRange' => $dateRange,
            'company_count' => [
                'total' => array_sum($company_count),
                'admin' => $company_count['Admin'] ?? 0,
                'users' => $company_count['User'] ?? 0,
                'reseller' => $company_count['Reseller'] ?? 0
            ],
            'sales' => [
                'total_orders' => array_sum(array_column($orderStats, 'count')),
                'total_amount' => array_sum(array_column($orderStats, 'amount')),

                'new_sale' => array_sum(array_column($orderStats, 'new_sale')),
                'renewal' => array_sum(array_column($orderStats, 'renewal')),

                'pending_count' => $orderStats['pending']['count'] ?? 0,
                'pending_amount' => $orderStats['pending']['amount'] ?? 0,

                'approved_count' => $orderStats['approved']['count'] ?? 0,
                'approved_amount' => $orderStats['approved']['amount'] ?? 0,

                'outstanding_payment' => $paymentSums['outstanding'],
                'received_payment' => $paymentSums['received'],

                'tax_amount' => $this->getTaxAmount($user, $dateRange)
            ],
            'hotLeads' => $this->hotLeads($user),
            'todaysTasks' => $this->todaysTasks($user),

            'topClients' => $this->getTopClients($user),

            'categorySummary' => $this->categorySummary($user, $dateRange),

            'weeklyRevenueSummary' => $this->weeklyRevenueSummary($user),

            'monthlyRevenueSummary' => $this->monthlyRevenueSummary($user),

            'targetAchievement' => $this->targetAchievement($user),

            'todaysEvents' => $this->todaysEvents($user),
        ]);
    }

    protected function userStatisticsCompany()
    {

        $company = Company::select('account_manager', DB::raw('COUNT(id) as total'))
            ->with(['accountManager:id,name'])
            ->groupBy('account_manager')
            ->get();

        return $company;
    }

    protected function userStatisticsOrders()
    {
        $query = Order::query();

        $orders = $query
            ->select('is_new', 'created_by', DB::raw('SUM(total_amount) as total_amount'))
            ->with(['createdBy:id,name'])
            ->where('accounts_status', 'approved')
            ->groupBy('is_new', 'created_by')
            ->get();
        $grouped = $orders->groupBy('created_by')->map(function ($items) {
            $user = $items->first()->createdBy;

            return [
                'created_by' => [
                    'id' => $user->id ?? null,
                    'name' => $user->name ?? 'Unknown',
                ],
                'new_sales' => $items->where('is_new', 1)->sum('total_amount'),
                'renewal' => $items->where('is_new', 0)->sum('total_amount'),
            ];
        })->values();

        return $grouped;
    }

    protected function userStatistics($salesDateRange, $sales_user)
    {
        $companyCounts = Company::select('account_manager', DB::raw('COUNT(id) as company_count'))
            ->with('accountManager:id,name')
            ->groupBy('account_manager')
            ->get()
            ->keyBy('account_manager');


        // For all the below queries date filter will be used
        $pendingApproval = Order::select('created_by', DB::raw('SUM(amount_pending) as pending_approval'))
            ->where('accounts_status', 'pending')
            ->when($sales_user->id != 0, function ($q) use ($sales_user) {
                $q->where('created_by', $sales_user->id);
            })
            ->when($salesDateRange['sales_from'] && $salesDateRange['sales_to'], function ($q) use ($salesDateRange) {
                $q->whereBetween(DB::raw('DATE(created_at)'), [$salesDateRange['sales_from'], $salesDateRange['sales_to']]);
            })
            ->groupBy('created_by')
            ->get()
            ->keyBy('created_by');

        $pendingAmount = Order::select('created_by', DB::raw('SUM(amount_pending) as pending_amount'))
            ->when($sales_user->id != 0, function ($q) use ($sales_user) {
                $q->where('created_by', $sales_user->id);
            })
            ->when($salesDateRange['sales_from'] && $salesDateRange['sales_to'], function ($q) use ($salesDateRange) {
                $q->whereBetween(DB::raw('DATE(created_at)'), [$salesDateRange['sales_from'], $salesDateRange['sales_to']]);
            })
            ->groupBy('created_by')
            ->get()
            ->keyBy('created_by');

        $totalPayment = Order::select('created_by', DB::raw('SUM(total_amount) as total_amount'))
            ->when($sales_user->id != 0, function ($q) use ($sales_user) {
                $q->where('created_by', $sales_user->id);
            })
            ->where('accounts_status', 'approved')
            ->when($salesDateRange['sales_from'] && $salesDateRange['sales_to'], function ($q) use ($salesDateRange) {
                $q->whereBetween(DB::raw('DATE(created_at)'), [$salesDateRange['sales_from'], $salesDateRange['sales_to']]);
            })
            ->groupBy('created_by')
            ->get()
            ->keyBy('created_by');

        $sales = Order::select('is_new', 'created_by', DB::raw('SUM(total_amount) as total_amount'))
            ->when($sales_user->id != 0, function ($q) use ($sales_user) {
                $q->where('created_by', $sales_user->id);
            })
            ->where('accounts_status', 'approved')
            ->when($salesDateRange['sales_from'] && $salesDateRange['sales_to'], function ($q) use ($salesDateRange) {
                $q->whereBetween(DB::raw('DATE(created_at)'), [$salesDateRange['sales_from'], $salesDateRange['sales_to']]);
            })
            ->groupBy('is_new', 'created_by')
            ->get()
            ->groupBy('created_by');

        // === Collect all unique user IDs (from orders & companies) ===

        $userIds = collect()
            ->merge($pendingApproval->keys())
            ->merge($pendingAmount->keys())
            ->merge($totalPayment->keys())
            ->merge($sales->keys())
            ->merge($companyCounts->keys()) // from account_manager
            ->unique();

        // if user is selected then it will filter the selected user and return the same
        if ($sales_user->id != 0) {
            $userIds = collect([$sales_user->id]);
        }


        $users = User::whereIn('id', $userIds)->select('id', 'name')->get()->keyBy('id');

        // === Merge and return unified result ===

        return $userIds->map(function ($userId) use (
            $companyCounts,
            $pendingApproval,
            $pendingAmount,
            $totalPayment,
            $sales,
            $users
        ) {
            $total = $totalPayment[$userId]->total_amount ?? 0;
            $pending = $pendingAmount[$userId]->pending_amount ?? 0;
            $salesItems = $sales[$userId] ?? collect();

            return [
                'user' => [
                    'id' => $users[$userId]->id ?? null,
                    'name' => $users[$userId]->name ?? 'Unknown',
                ],
                'company_count' => $companyCounts[$userId]->company_count ?? 0,
                'pending_approval' => $pendingApproval[$userId]->pending_approval ?? 0,
                'pending_amount' => $pending,
                'total_amount' => $total,
                'received_amount' => $total - $pending,
                'new_sales' => $salesItems->where('is_new', 1)->sum('total_amount'),
                'renewal' => $salesItems->where('is_new', 0)->sum('total_amount'),
            ];
        })->values();
    }


    protected function latestPurchases()
    {

        $latestOrders = Order::select('id', 'company_id', 'category_id', 'total_amount', 'created_at')
            ->latest()
            ->where('accounts_status', 'approved')
            ->with(['service:id,title', 'company:id,company_name'])
            ->take(10)
            ->get();

        return  $latestOrders;
    }

    protected function topSalesExecutives()
    {
        $salesPerson = Order::select('created_by', DB::raw('SUM(total_amount) as total_amount'))
            ->with(['createdBy:id,name'])
            ->where('accounts_status', 'approved')
            ->groupBy('created_by')
            ->orderBy('total_amount', 'DESC')
            ->take(10)
            ->get();

        return $salesPerson;
    }

    protected function pendingTranscations()
    {
        $currentMonth = now()->month;
        $currentYear = now()->year;

        $pendingPayment = Order::where('accounts_status', 'pending')
            ->with('company:id,company_name')
            ->whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->get();

        return $pendingPayment;
    }

    protected function getCompanyCount($user)
    {
        $query = Company::select('client_type', DB::raw('COUNT(*) as count'))->groupBy('client_type');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->where('account_manager', $user->id);
        }

        return $query->get()->pluck('count', 'client_type')->toArray();
    }

    protected function todaysEvents($user)
    {
        return Event::whereDate('date', Carbon::today())->where('user_id', $user->id)->get(['title', 'start_time', 'end_time', 'type']);
    }

    protected function getOrderStats($user, $dateRange)
    {
        $query = Order::query();

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->whereHas('company', function ($q) use ($user) {
                $q->where('account_manager', $user->id);
            });
        }

        $query->when($dateRange['from'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '>=', $dateRange['from']);
        });

        $query->when($dateRange['to'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '<=', $dateRange['to']);
        });

        return $query->select(
            'accounts_status',
            DB::raw('COUNT(*) as count'),
            DB::raw('SUM(total_amount) as amount'),
            DB::raw("SUM(CASE WHEN is_new = 1 THEN total_amount ELSE 0 END) as new_sale"),
            DB::raw("SUM(CASE WHEN is_new = 0 THEN total_amount ELSE 0 END) as renewal")
        )
            ->groupBy('accounts_status')
            ->get()
            ->mapWithKeys(function ($item) {
                return [
                    $item->accounts_status => [
                        'count' => (int) $item->count,
                        'amount' => (float) $item->amount,
                        'new_sale' => (float) $item->new_sale,
                        'renewal' => (float) $item->renewal
                    ]
                ];
            })->toArray();
    }

    protected function categorySummary($user, $dateRange)
    {
        $ordersSubquery = Order::select('orders.*')
            ->where('accounts_status', 'approved')
            ->when($user->team_id == config('services.ids.teams.sales'), function ($query) use ($user) {
                $query->whereHas('company', function ($q) use ($user) {
                    $q->where('account_manager', $user->id);
                });
            });

        $ordersSubquery->when($dateRange['from'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '>=', $dateRange['from']);
        });

        $ordersSubquery->when($dateRange['to'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '<=', $dateRange['to']);
        });

        // Full query with left join to include all categories
        $results = DB::table('categories')
            ->leftJoinSub($ordersSubquery, 'orders', function ($join) {
                $join->on('categories.id', '=', 'orders.category_id');
            })
            ->select('categories.title as category_name', DB::raw('COALESCE(SUM(orders.total_amount), 0) as total_sale'))
            ->groupBy('categories.title')
            ->pluck('total_sale', 'category_name');

        return $results;
    }

    protected function weeklyRevenueSummary($user)
    {
        // Step 1: Get raw weekly data grouped by weekday and category
        $startOfWeek = Carbon::now()->startOfWeek(); // Sunday
        $endOfWeek = Carbon::now()->endOfWeek();     // Saturday


        $weeklyData = Order::where('accounts_status', 'approved')
            ->whereBetween('orders.created_at', [$startOfWeek, $endOfWeek])
            ->whereHas('company', function ($query) use ($user) {
                if ($user->team_id == config('services.ids.teams.sales')) {
                    $query->where('account_manager', $user->id);
                }
            })
            ->join('categories', 'orders.category_id', '=', 'categories.id')
            ->selectRaw('
            DAYNAME(orders.created_at) as weekday,
            categories.title as category_name,
            SUM(orders.total_amount) as total_sale
        ')
            ->groupByRaw('weekday, categories.title')
            ->orderByRaw('FIELD(weekday, "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday")')
            ->get()
            ->groupBy('weekday')
            ->map(function ($dayData) {
                return $dayData->mapWithKeys(function ($item) {
                    return [$item->category_name => (float) $item->total_sale];
                });
            });
        // dd($weeklyData);
        // Step 2: Collect all unique categories from the whole week
        $allCategories = $weeklyData->flatMap(function ($day) {
            return $day->keys();
        })->unique()->values();

        // Step 3: Format final chart data
        $formattedData = [];
        $weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        foreach ($weekdays as $weekday) {
            $dayData = $weeklyData->get($weekday, collect());
            $entry = ['weekday' => substr($weekday, 0, 3)];

            foreach ($allCategories as $category) {
                $entry[$category] = $dayData->get($category, 0);
            }

            $formattedData[] = $entry;
        }

        return $formattedData;
    }

    protected function monthlyRevenueSummary($user)
    {
        $currentYear = now()->year;

        // Step 1: Get monthly totals grouped by month and category
        $monthlyData = Order::whereYear('orders.created_at', $currentYear)
            ->where('accounts_status', 'approved')
            ->whereHas('company', function ($query) use ($user) {
                if ($user->team_id == config('services.ids.teams.sales')) {
                    $query->where('account_manager', $user->id);
                }
            })
            ->join('categories', 'orders.category_id', '=', 'categories.id')
            ->selectRaw('
            MONTH(orders.created_at) as month_num,
            categories.title as category_name,
            SUM(orders.total_amount) as total_sale
        ')
            ->groupByRaw('month_num, categories.title')
            ->orderBy('month_num')
            ->get()
            ->groupBy('month_num')
            ->map(function ($monthData) {
                return $monthData->mapWithKeys(function ($item) {
                    return [$item->category_name => (float) $item->total_sale];
                });
            });

        // Step 2: Get all category names used in the current year
        $allCategories = $monthlyData->flatMap(fn($month) => $month->keys())->unique()->values();

        // Step 3: Define months in order
        $months = [
            1 => 'January',
            2 => 'February',
            3 => 'March',
            4 => 'April',
            5 => 'May',
            6 => 'June',
            7 => 'July',
            8 => 'August',
            9 => 'September',
            10 => 'October',
            11 => 'November',
            12 => 'December',
        ];

        // Step 4: Format final chart data
        $formattedData = [];

        foreach ($months as $num => $name) {
            $monthData = $monthlyData->get($num, collect());
            $entry = ['month' => $name];

            foreach ($allCategories as $category) {
                $entry[$category] = $monthData->get($category, 0);
            }

            $formattedData[] = $entry;
        }

        return $formattedData;
    }


    public function targetAchievement($user)
    {
        $latestTargetAmount = Target::where('assignee', $user->id)->latest()->first();

        // Get achieved amount, default to 0 if not available
        $achieved = (float) ($latestTargetAmount->achieved_amount ?? 0);

        // Get target amount
        $target = (float) $latestTargetAmount?->amount;

        $remaining = max($target - $achieved, 0);

        $total = $target;

        return [
            'total' => $total,
            'data' => [
                ['name' => 'Achieved', 'value' => $achieved, 'fill' => 'var(--color-Achieved)'],
                ['name' => 'Remaining', 'value' => $remaining, 'fill' => 'var(--color-Remaining)'],
            ]
        ];
    }

    protected function getPaymentSums($user, $dateRange)
    {
        $query = Order::where('accounts_status', 'approved');

        if ($user->team_id == config('services.ids.teams.sales')) {
            $query->whereHas('company', function ($q) use ($user) {
                $q->where('account_manager', $user->id);
            });
        }

        $query->when($dateRange['from'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '>=', $dateRange['from']);
        });

        $query->when($dateRange['to'], function ($q) use ($dateRange) {
            $q->whereDate('created_at', '<=', $dateRange['to']);
        });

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

    protected function getTaxAmount($user, $dateRange)
    {
        return OrderItems::whereHas('order', function ($query) use ($user, $dateRange) {
            $query->where('accounts_status', 'approved');

            if ($user->team_id == config('services.ids.teams.sales')) {
                $query->whereHas('company', function ($q) use ($user) {
                    $q->where('account_manager', $user->id);
                });
            }

            $query->when($dateRange['from'], function ($q) use ($dateRange) {
                $q->whereDate('created_at', '>=', $dateRange['from']);
            });

            $query->when($dateRange['to'], function ($q) use ($dateRange) {
                $q->whereDate('created_at', '<=', $dateRange['to']);
            });
        })
            ->where('tax_percent', '!=', 0)
            ->selectRaw('SUM((total_amount * tax_percent) / 100) as tax_total')
            ->value('tax_total') ?? 0;
    }
}
