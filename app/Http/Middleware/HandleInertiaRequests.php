<?php

namespace App\Http\Middleware;

use App\Models\Order;
use App\Models\Pipeline;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $roleNames = $user?->roles->pluck('name')->toArray();
        $permissions = !empty($roleNames) ? array_values($user->roles->flatMap(function ($role) {
            return $role->permissions->pluck('name');
        })->unique()->toArray()) : [];

        $pipelines = Cache::remember('pipelines', now()->addMinutes(60), function () {
            return Pipeline::select('id', 'title', 'slug')->get();
        });

        $pendingApproval = null;

        if ($user?->hasRole('Sales Manager')) {
            $pendingApproval = Order::where('manager_status', 'pending')
                ->with('company:id,company_name')
                ->get()
                ->map(function ($order) {
                    return [
                        'id' => $order->id,
                        'company_name' => $order->company->company_name,
                    ];
                });
        } elseif ($user?->team_id ==  config('services.ids.teams.accounts')) {
            $pendingApproval =  Order::where(function ($query) {
                $query->where('manager_status', 'approved')
                    ->orWhere('manager_status', null);
            })->where('accounts_status', 'pending')
                ->with('company:id,company_name')
                ->get()
                ->map(function ($order) {
                    return [
                        'id' => $order->id,
                        'company_name' => $order->company->company_name,
                    ];
                });
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => fn() => [
                'user' => $user,
                'notification' => $user?->notifications,
                'pending_approval' => $pendingApproval,
                'roles' => $roleNames,
                'permissions' => $permissions,
            ],
            'pipelines' => $pipelines,
            // 'ziggy' => fn(): array => [
            //     ...(new Ziggy)->toArray(),
            //     'location' => $request->url(),
            // ],
            'flash' => [
                'success' => fn() => $request->session()->get('success'),
                'warning' => fn() => $request->session()->get('warning'),
                'error' => fn() => $request->session()->get('error'),
                'downloadsuccessfile' => fn() => $request->session()->get('downloadsuccessfile'),
                'downloaderrorfile' => fn() => $request->session()->get('downloaderrorfile'),
                'response' => fn() => $request->session()->get('response'),
            ]
        ];
    }
}
