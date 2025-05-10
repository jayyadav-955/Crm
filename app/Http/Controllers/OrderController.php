<?php

namespace App\Http\Controllers;

use App\Models\Bank;
use App\Models\Company;
use App\Models\Order;
use App\Models\OrderItems;
use App\Models\Service;
use App\Models\Transaction;
use App\Models\User;
use App\Services\ResponseService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Support\Facades\Auth;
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
            new Middleware('permission:create-payment|approve-payment', only: ['addpayment']),
            new Middleware('permission:approve-payment', only: ['verifyTransaction', 'edit', 'update']),
        ];
    }

    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $accessibleCompanyIds = Company::accessFiltered()->pluck('id');

        $orders = QueryBuilder::for(Order::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company.company_search'),
                AllowedFilter::exact('accounts_status', 'accounts_status')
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
                AllowedFilter::callback('created_by', function ($query, $value) {
                    $query->where('created_by', $value);
                }),
            ]))
            ->with([
                'company:id,company_name',
                'service:id,title',
                'platform_url:id,link',
                'createdBy:id,name',
                'managerAppRejBy:id,name',
                'accountsAppRejBy:id,name'
            ])
            ->where(function ($q) {
                $q->where('manager_status', 'approved')
                    ->orWhereNull('manager_status');
            })
            ->latest();

        return response()->json(paginateResponse($orders, $perPage));
    }

    public function accountIndex()
    {
        $sales_users = User::select('id', 'name')->where('team_id', config('services.ids.teams.sales'))->get();

        return Inertia::render('payment/AccountIndex', compact('sales_users'));
    }

    public function pendingFetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $pendingTotals = QueryBuilder::for(Order::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company.company_search'),
            ]))->select('company_id', DB::raw('SUM(amount_pending) as total_pending'))
            ->groupBy('company_id')
            ->where('accounts_status', 'approved')
            ->havingRaw('SUM(amount_pending) > 0')
            ->with([
                'company:id,account_manager,company_name',
                'company.accountManager:id,name'
            ]);

        $user = Auth::user();

        if ($user->team_id == config('services.ids.teams.sales')) {
            $accessibleCompanyIds = Company::accessFiltered()->pluck('id');
            $pendingTotals->whereIn('company_id', $accessibleCompanyIds);
        }

        return response()->json(paginateResponse($pendingTotals, $perPage));
    }


    public function pendingPayment()
    {
        $banks = Bank::select('id', 'bank_name')->where('status', 1)->get();
        return Inertia::render('payment/PendingPayment', compact('banks'));
    }

    public function transactionfetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $transactions = QueryBuilder::for(Transaction::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search'),
                AllowedFilter::scope('company_search', 'payments.company.company_search'),

                AllowedFilter::callback('is_verified', function ($query, $value) {
                    if ($value == 1) {
                        $query->where('is_verified', true);
                    } elseif ($value == 2) {
                        $query->where('is_verified', false);
                    }
                }),
                AllowedFilter::callback('from', function ($query, $value) {
                    $query->where('payment_date', '>=', Carbon::parse($value));
                }),
                AllowedFilter::callback('to', function ($query, $value) {
                    $query->where('payment_date', '<=', Carbon::parse($value));
                }),
                AllowedFilter::callback('created_by', function ($query, $value) {
                    $query->whereHas('payments', function ($q) use ($value) {
                        $q->where('created_by', $value);
                    });
                })
            ]))
            ->with([
                'payments:id,company_id,created_by,payment_type',
                'payments.createdBy:id,name',
                'payments.company:id,company_name',
                'bank:id,bank_name',
                'payments.service:id,title',

            ])->latest();

        return response()->json(paginateResponse($transactions, $perPage));
    }

    public function transactions()
    {
        $banks = Bank::select('id', 'bank_name')->where('status', 1)->get();
        $sales_users = User::select('id', 'name')->where('team_id', config('services.ids.teams.sales'))->get();


        return Inertia::render('payment/Transactions', compact('banks', 'sales_users'));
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
            'transactions',
            'transactions.bank:id,bank_name',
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

            $tax_percent = $company->charge_tax ? 18 : 0;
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
                'remark' => $request->remark,
                'due_date' => $request->payment_type != 'prepaid'
                    ? Carbon::parse($request->payment_date)?->addDays($company->credit_days)
                    : null,
                'is_new' => !Order::where('company_id', $company->id)
                    ->where('category_id', $request->category_id)
                    ->exists() ? true : false,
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
                    'payment_date' => $request->payment_date,
                    // 'is_verified' => true,
                    'remark' => $request->remark,
                ]);
                // $order->transactions()->attach([$transaction->id]);

                $order->transactions()->attach($transaction->id, [
                    'amount_deducted' => $transactionAmount
                ]);

                // attach p_screenshot to Transaction model
                if ($request->hasFile('p_screenshot')) {
                    $transaction->addMedia($request->file('p_screenshot'))
                        ->toMediaCollection('p_screenshots');
                }
            }

            DB::commit();
            return ResponseService::successRedirectResponse('payment.index', null, 'paymentStore');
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

        $order = Order::find($order_id);

        $request->merge(['payment_type' => $order->payment_type]);

        if ($order->payment_type == 'postpaid' && $order->invoice_number != null) {
            return ResponseService::warningResponse('Invoice can be upload only once.');
        }

        $request->validate([
            'invoice_number' => 'nullable|max:50|required_if:payment_type,prepaid,partial_paid',
            'invoice_date'   => 'nullable|date|required_if:payment_type,prepaid,partial_paid',
            'accounts_status' => 'required|in:approved,rejected',
            'transaction_remark' => 'required|max:255',
            'invoice_file' => [
                'sometimes',
                function ($attribute, $value, $fail) use ($request) {
                    $type = $request->payment_type;
                    $hasFile = $request->hasFile('invoice_file');

                    // Case 1: prepaid or partial_paid always require file
                    if (in_array($type, ['prepaid', 'partial_paid']) && !$hasFile) {
                        return $fail('Invoice PDF is required.');
                    }

                    // Case 2: postpaid with invoice number or date requires file
                    if (
                        $type === 'postpaid' &&
                        ($request->invoice_number || $request->invoice_date) &&
                        !$hasFile
                    ) {
                        return $fail('Invoice PDF is required.');
                    }

                    // If file is present, check format
                    if ($hasFile) {
                        $file = $request->file('invoice_file');
                        if (!$file->isValid()) {
                            return $fail('Uploaded file is not valid.');
                        }

                        if (!in_array($file->extension(), ['pdf'])) {
                            return $fail('Invoice must be a PDF.');
                        }

                        if ($file->getSize() > 2 * 1024 * 1024) {
                            return $fail('Invoice must not exceed 2MB.');
                        }
                    }
                },
            ],
        ]);



        if (in_array($order->payment_type, ['prepaid', 'partial_paid', 'postpaid'])) {
            $createdAt = $order->created_at;
            $now = now();

            if ($createdAt->diffInHours($now) > 24 && $request->accounts_status !== "approved") {
                return ResponseService::warningResponse('Status can only be updated within 24 hours for orders.');
            }
        }


        $order->update([
            'accounts_status' => $request->accounts_status,
            'accounts_app_rej_by' => $request->user()->id,
            'invoice_number' => $request->invoice_number,
            'invoice_date' => $request->invoice_date
        ]);

        if ($request->accounts_status === "approved") {
            if (in_array($order->payment_type, ['prepaid', 'partial_paid'])) {
                $transaction = $order->transactions()->first();
                $transaction->update(['remark' => $request->transaction_remark]);
            }

            if ($request->hasFile('invoice_file')) {
                // Attach invoice to the order (not transaction)
                $order->addMedia($request->file('invoice_file'))
                    ->toMediaCollection('invoices');
            }
        }

        $message = $request->accounts_status == "approved" ? "Payment form approved successfully!" : "Payment form rejected successfully!";
        return ResponseService::successResponse($message);
    }

    public function addpayment(Request $request)
    {
        $request->validate([
            'company_id' => 'required|exists:companies,id',
            'bank_id' => 'required|exists:banks,id',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'required|in:neft,imps,cheque,cash_deposit,upi,shedule_neft',
            'transaction_id' => 'required|max:100',
            'p_screenshot' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
            'payment_date' => 'required|date|before_or_equal:today',
            'remark' => 'required|max:255'
        ]);

        DB::beginTransaction();

        try {
            $remainingAmount = $request->amount;

            $user = Auth::user();

            // Create transaction
            $transaction = Transaction::create([
                'bank_id' => $request->bank_id,
                'amount' => $request->amount,
                'transaction_type' => $request->payment_method,
                'transaction_id' => $request->transaction_id,
                'payment_date' => $request->payment_date,
                'remark' => $request->remark,
                'is_verified' => $user->team_id == config('services.ids.teams.accounts') ? true : false
            ]);

            // Store screenshot
            if ($request->hasFile('p_screenshot')) {
                $transaction->addMedia($request->file('p_screenshot'))
                    ->toMediaCollection('p_screenshots');
            }

            // Get old orders with pending amount
            $orders = Order::where('company_id', $request->company_id)
                ->where('accounts_status', 'approved')
                ->where('amount_pending', '>', 0)
                ->orderBy('created_at') // oldest first
                ->get();

            $attachedOrders = [];

            foreach ($orders as $order) {
                if ($remainingAmount <= 0) {
                    break;
                }

                $deductAmount = min($remainingAmount, $order->amount_pending);
                $order->amount_pending -= $deductAmount;
                $order->save();

                $order->transactions()->attach($transaction->id, [
                    'amount_deducted' => $deductAmount
                ]);

                // //  $order->transactions()->attach([$transaction->id]);

                $remainingAmount -= $deductAmount;
                $attachedOrders[] = $order->id;
            }

            DB::commit();
            return ResponseService::successResponse('paymentStore');
        } catch (\Throwable $e) {
            DB::rollBack();
            ResponseService::errorResponse($e);
        }
    }

    // this is for verifying payment (postpaid), added by sales team for accounts team
    public function verifyTransaction(Request $request, Transaction $transaction)
    {
        // $request->validate([
        //     'company_id' => 'required|exists:companies,id',
        //     'bank_id' => 'required|exists:banks,id',
        //     'amount' => 'required|numeric|min:0',
        //     'payment_method' => 'required|in:neft,imps,cheque,cash_deposit,upi,shedule_neft',
        //     'transaction_id' => 'required|max:100',
        //     'p_screenshot' => 'required|file|mimes:jpeg,png,jpg,pdf|max:2048',
        //     'payment_date' => 'required|date|before_or_equal:today',
        //     'remark' => 'required|max:255',
        //     'is_verified' => true
        // ]);

        try {

            // $transaction->update($request->all());

            $transaction->update([
                'is_verified' => true
            ]);

            ResponseService::successResponse('Transaction Verified Successfully');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function edit($order_id)
    {
        $order = Order::with([
            'company:id,company_name,charge_tax',
            'service:id,title',
            'platform_url:id,link',
            'orderItems',
        ])->where('payment_type', 'postpaid')->findOrFail($order_id);

        return Inertia::render('payment/EditPayment', compact('order'));
    }

    // below function update the service items from the postpaid orders

    public function update(Request $request, $order_id)
    {
        $exists = DB::table('order_transaction')
            ->where('order_id', $order_id)
            ->exists();

        $order = Order::where('payment_type', 'postpaid')->findOrFail($order_id);


        if ($exists) {
            return ResponseService::warningResponse('Unauthorized to perform this operation.');
        }

        if ($order->accounts_status == 'rejected') {
            return ResponseService::warningResponse('Rejected order cannot be edited.');
        }

        $request->validate([
            'order_items' => 'required|array',
            'order_items.*.quantity' => 'required|integer|min:0',
            'order_items.*.unit_price' => 'required|numeric|min:0',
            'order_items.*.extra_quantity' => 'required|integer|min:0',
        ]);

        try {
            DB::beginTransaction();

            $tax_percent = $order->company->charge_tax ? 18 : 0;

            $net_amount = 0;

            // Calculate total amount before creating the order
            foreach ($request->order_items as $order_items) {
                if ($order_items['quantity'] > 0) {
                    $withoutTax = $order_items['quantity'] * $order_items['unit_price'];
                    $totalAmount = $withoutTax + $withoutTax * ($tax_percent / 100);
                    $net_amount += $totalAmount;
                }
            }

            foreach ($request->order_items as $order_item) {
                if ($order_item['quantity'] > 0) {
                    $withoutTax = $order_item['quantity'] * $order_item['unit_price'];
                    $totalAmount = $withoutTax + $withoutTax * ($tax_percent / 100);

                    OrderItems::where('order_id', $order_id)
                        ->where('service_id', $order_item['service_id']) // note: use from data
                        ->update([
                            'unit_price' => $order_item['unit_price'],
                            'quantity' => $order_item['quantity'],
                            'extra_quantity' => $order_item['extra_quantity'],
                            'tax_percent' => $tax_percent,
                            'total_amount' => $totalAmount,
                        ]);
                }
            }

            $order->update([
                'total_amount' => $net_amount,
                'amount_pending' => $net_amount
            ]);

            DB::commit();
            return ResponseService::successRedirectResponse('payment.show', $order_id, 'paymentUpdated');
        } catch (\Throwable $e) {
            DB::rollBack();
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Order $order)
    {
        try {
            $order->delete();
            ResponseService::successResponse('paymentDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function delete_order($order_id)
    {
        try {
            $order = Order::findOrFail($order_id);

            if ($order->accounts_status === 'pending') {
                if ($order->payment_type === 'postpaid') {
                    // Soft delete the order directly
                    $order->delete();
                }

                if (in_array($order->payment_type, ['prepaid', 'partial_paid'])) {
                    // Optionally: delete related transactions if no payment made
                    // Assuming there's a relationship like $order->transactions()

                    // if ($order->transactions()->exists()) {
                    //     return ResponseService::warningResponse('Cannot delete order with payment transactions.');
                    // }

                    $order->transactions()->delete(); // this also needs soft deletes in transaction model
                    $order->delete();
                }

                return ResponseService::successResponse('Order deleted successfully.');
            }

            return ResponseService::warningResponse('Only pending orders can be deleted.');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }
}
