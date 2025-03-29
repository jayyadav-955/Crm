<?php

namespace App\Http\Controllers;

use App\Models\Bank;
use App\Models\BusinessType;
use App\Models\Company;
use App\Models\Order;
use App\Models\OrderItems;
use App\Models\Service;
use App\Models\Transaction;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Inertia\Inertia;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            new Middleware('permission:list-payment|approve-payment', only: ['show']),
        ];
    }

    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $accessibleCompanyIds = Company::accessFiltered()->pluck('id');

        $orders = QueryBuilder::for(Order::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company.company_search'),
            ]))
            ->with([
                'company:id,company_name,account_manager',
                'service:id,title',
                'platform_url:id,link',
                'createdBy:id,name',
                'managerAppRejBy:id,name',
                'accountsAppRejBy:id,name'
            ])
            ->whereIn('company_id', $accessibleCompanyIds);

        return response()->json(paginateResponse($orders, $perPage));
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('payment/Index');
    }

    public function accountsFetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $orders = QueryBuilder::for(Order::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company.company_search'),
            ]))
            ->with([
                'company:id,company_name',
                'service:id,title',
                'platform_url:id,link',
                'createdBy:id,name',
                'managerAppRejBy:id,name',
                'accountsAppRejBy:id,name'
            ])
            ->where('manager_status', 'approved')
            ->orWhereNull('manager_status');

        return response()->json(paginateResponse($orders, $perPage));
    }

    public function accountIndex()
    {
        return Inertia::render('payment/AccountIndex');
    }

    public function create($company_id)
    {
        $company = Company::accessFiltered()->with([
            'services' => function ($query) {
                $query->where('status', true)
                    ->with('platform', 'category');
            }
        ])->findOrFail($company_id);

        $pendingAmount = Order::where('company_id', $company_id)->sum('amount_pending');

        $pendingCredits = $company->credit_limit - $pendingAmount;

        $services = Service::select('id', 'category_id', 'title', 'price')->get();

        $banks = Bank::select('id', 'bank_name')->where('status', 1)->get();

        $company->services->each(function ($service) {
            $service->makeHidden(['category', 'platform']);
        });

        return Inertia::render('payment/Form', compact('company', 'services', 'banks', 'pendingCredits'));
    }

    public function show($order_id)
    {
        $orderQuery = Order::with([
            'company:id,company_name',
            'service:id,title',
            'platform_url:id,link',
            'createdBy:id,name',
            'managerAppRejBy:id,name',
            'accountsAppRejBy:id,name',
            'orderItems',
            'transactions'
        ]);

        if (!cando('approve-payment')) {
            $orderQuery->whereHas('company', function ($query) {
                $query->accessFiltered();
            });
        }

        $order = $orderQuery->findOrFail($order_id);

        return Inertia::render('payment/Show', compact('order'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, $company_id)
    {
        $company = Company::accessFiltered()->findOrFail($company_id);

        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'platform_id' => 'required|exists:platform_urls,id',
            'bank_id' => 'nullable|exists:banks,id|required_if:payment_type,prepaid|required_if:payment_type,partial_paid',
            'payment_type' => 'required|in:prepaid,postpaid,partial_paid',
            'payment_method' => 'nullable|in:neft,imps,cheque,cash_deposit,upi,shedule_neft|required_if:payment_type,prepaid|required_if:payment_type,partial_paid',
            'transaction_id' => 'nullable|max:100|required_if:payment_type,prepaid|required_if:payment_type,partial_paid',
            'p_screenshot' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048|required_if:payment_type,prepaid|required_if:payment_type,partial_paid',
            'payment_date' => 'nullable|date|before_or_equal:today|required_if:payment_type,prepaid|required_if:payment_type,partial_paid',
            'remark' => 'required|max:255',

            'service_values' => 'required|array',
            'service_values.*.quantity' => 'required|integer|min:0',
            'service_values.*.unit_price' => 'required|numeric|min:0',
            'service_values.*.extra_quantity' => 'required|integer|min:0',
        ]);

        try {
            DB::beginTransaction();

            $tax_percent = $company->gst_no ? 18 : 0;
            $net_amount = 0;

            // Calculate total amount before creating the order
            foreach ($request->service_values as $service_value) {
                if ($service_value['quantity'] > 0) {
                    $withoutTax = $service_value['quantity'] * $service_value['unit_price'];
                    $totalAmount = $withoutTax + $withoutTax * ($tax_percent / 100);
                    $net_amount += $totalAmount;
                }
            }

            $hasManager = $request->user()->manager_id !== null;

            $order = Order::create([
                'company_id' => $company->id,
                'category_id' => $request->category_id,
                'platform_id' => $request->platform_id,
                'payment_type' => $request->payment_type,
                'total_amount' => $net_amount,
                'created_by' => $request->user()->id,
                'manager_status' => $hasManager ? 'pending' : null,
                'accounts_status' => 'pending',
                'remark' => $request->remark
            ]);

            $orderId = $order->id;

            foreach ($request->service_values as $serviceId  => $service_value) {
                if ($service_value['quantity'] > 0) {
                    $withoutTax = $service_value['quantity'] * $service_value['unit_price'];
                    $totalAmount = $withoutTax + $withoutTax * ($tax_percent / 100);
                    OrderItems::create([
                        'order_id' => $orderId,
                        'service_id' => $serviceId,
                        'unit_price' => $service_value['unit_price'],
                        'quantity' => $service_value['quantity'],
                        'extra_quantity' => $service_value['extra_quantity'],
                        'tax_percent' => $tax_percent,
                        'total_amount' => $totalAmount
                    ]);
                }
            }

            if ($request->payment_type === 'prepaid') {
                $amountPending = 0;
                $transactionAmount = $net_amount;
            } elseif ($request->payment_type === 'partial_paid') {
                $amountPending = $net_amount - $request->amount_paid;
                $transactionAmount = $request->amount_paid;
            } else {
                $amountPending = $net_amount; //for postpaid
            }

            $order->update([
                'amount_pending' => $amountPending
            ]);

            if (in_array($request->payment_type, ['prepaid', 'partial_paid'])) {
                $transaction = Transaction::create([
                    'bank_id' => $request->bank_id,
                    'amount' => $transactionAmount,
                    'transaction_type' => $request->payment_method,
                    'transaction_id' => $request->transaction_id,
                    'payment_date' => $request->payment_date
                ]);
                $order->transactions()->attach([$transaction->id]);

                // attach p_screenshot to Transaction model
                if ($request->hasFile('p_screenshot')) {
                    $transaction->addMedia($request->file('p_screenshot'))
                        ->toMediaCollection('p_screenshots');
                }
            }

            DB::commit();
            return ResponseService::successRedirectResponse('payment.index', 'paymentStore');
        } catch (\Throwable $e) {
            DB::rollBack();
            ResponseService::errorResponse($e);
        }
    }

    public function managerstatus(Request $request, $order_id)
    {
        $request->validate([
            'manager_status' => 'required|in:approved,rejected',
            'manager_remark' => 'required|max:255',
        ]);

        $order = Order::find($order_id);

        $order->update([
            'manager_status' => $request->manager_status,
            'manager_remark' => $request->manager_remark,
            'manager_app_rej_by' => $request->user()->id
        ]);

        $message = $request->manager_status == "approved" ? "Payment form approved successfully!" : "Payment form rejected successfully!";
        return ResponseService::successResponse($message);
    }

    public function status(Request $request, $order_id)
    {
        $request->validate([
            'accounts_status' => 'required|in:approved,rejected',
            'transaction_remark' => 'required|max:255',
            'invoice_file' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048|required_if:accounts_status,approved',
        ]);

        $order = Order::find($order_id);

        $order->update([
            'accounts_status' => $request->accounts_status,
            'accounts_app_rej_by' => $request->user()->id
        ]);

        if ($request->accounts_status === "approved") {
            if (in_array($order->payment_type, ['prepaid', 'partial_paid'])) {
                $transaction = $order->transactions()->first();
                $transaction->update(['remark' => $request->transaction_remark]);

                if ($request->hasFile('invoice_file')) {
                    $transaction->addMedia($request->file('invoice_file'))
                        ->toMediaCollection('invoices');
                }
            }
        }

        $message = $request->status == "approved" ? "Payment form approved successfully!" : "Payment form rejected successfully!";
        return ResponseService::successResponse($message);
    }

    public function edit(Company $company)
    {
        $businesstypes = BusinessType::select('id', 'title')->get();
        $company = [
            'id' => $company->id,
            'company_name' => $company->company_name ?? '',
            'business_type' => $company->business_type ?? '',
            'email' => $company->email ?? '',
            'a_email' => $company->a_email ?? '',
            'phone' => $company->phone ?? '',
            'a_phone' => $company->a_phone ?? '',
            'address_line' => $company->address_line ?? '',
            'pincode' => $company->pincode ?? '',
            'city' => $company->city ?? '',
            'state' => $company->state ?? '',
            'country' => $company->country ?? '',
            'gst_no' => $company->gst_no ?? '',
            'aadhar_no' => $company->aadhar_no ?? '',
            'pan_no' => $company->pan_no ?? '',
            'website' => $company->website ?? '',
            'cp_name' => $company->cp_name ?? '',
        ];
        return Inertia::render('company/Form', compact('company', 'businesstypes'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Company $company)
    {
        $request->validate([
            'company_name' => 'required|string|max:100',
            'business_type' => 'required|exists:business_types,id',
            'email' => 'nullable|email|max:100|unique:companies,email,' . $company->id,
            'a_email' => 'nullable|email|max:100|unique:companies,a_email,' . $company->id,
            'phone' => 'required|string|size:10|unique:companies,phone,' . $company->id,
            'a_phone' => 'nullable|string|size:10|unique:companies,a_phone,' . $company->id,
            'address_line' => 'nullable|string|max:255',
            'pincode' => 'required|string|max:6',
            'country' => 'required|string|max:50',
            'gst_no' => 'nullable|string|size:15|unique:companies,gst_no,' . $company->id,
            'aadhar_no' => 'nullable|string|size:12|unique:companies,aadhar_no,' . $company->id,
            'pan_no' => 'nullable|string|size:10|unique:companies,pan_no,' . $company->id,
            'website' => 'nullable|url|max:100',
            'cp_name' => 'nullable|string|max:100'
        ]);

        try {
            $company->update($request->except(['city', 'state', 'gst_file', 'aadhar_file', 'pan_file']));
            return ResponseService::successRedirectResponse('company.index', 'companyUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Company $company)
    {
        try {
            $company->delete();
            ResponseService::successResponse('companyDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
