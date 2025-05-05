<?php

namespace App\Http\Controllers;

use App\Models\BusinessType;
use App\Models\Category;
use App\Models\Company;
use App\Models\CompanyService;
use App\Models\Document;
use App\Models\FcmToken;
use App\Models\PlatformUrl;
use App\Models\User;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;



class CompanyController extends Controller implements HasMiddleware
{
    public static function middleware(): array
    {
        return [
            'auth',
            new Middleware('permission:list-company|create-company|edit-company|delete-company', only: ['index', 'fetch', 'show']),
            new Middleware('permission:create-company', only: ['create', 'store']),
            new Middleware('permission:edit-company', only: ['edit', 'update']),
            new Middleware('permission:delete-company', only: ['destroy']),
        ];
    }
    public function fetch(Request $request)
    {
        $perPage = $request->input('perpage', 10);

        $accessibleCompanyIds = Company::accessFiltered()->pluck('id');

        $companies = QueryBuilder::for(Company::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company_search'),
                AllowedFilter::exact('business_type', 'business_type'),
                AllowedFilter::exact('account_manager', 'account_manager'),

            ]))
            ->with([
                'businessType:id,title',
                'accountManager:id,name',
                'services',
                'services.category:id,title',
                'cityState'
            ])
            ->whereIn('id', $accessibleCompanyIds);

        // if (!cando('list-company-others')) {
        //     $userid = Auth::id();
        //     $companies->where('account_manager', $userid);
        // }

        return response()->json(paginateResponse($companies, $perPage));
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $business_types = BusinessType::select('id', 'title')->get();
        $sales_users = User::select('id', 'name') ->where('team_id',config('services.ids.teams.sales'))->get();

        return Inertia::render('company/Index', compact('business_types', 'sales_users'));
    }

    public function create()
    {
        $businesstypes = BusinessType::select('id', 'title')->get();
        return Inertia::render('company/Form', compact('businesstypes'));
    }

    public function show($company_id)
    {
        $company = Company::accessFiltered()
            ->where('id', $company_id)
            ->with(['accountManager:id,name', 'services', 'services.category:id,title', 'services.platform:id,link', 'businessType:id,title', 'cityState', 'documents'])
            ->firstOrFail();
        $categories = Category::select('id', 'title')->get();
        $platforms = PlatformUrl::select('id', 'category_id', 'link')->get();

        return Inertia::render('company/Show', compact('company', 'categories', 'platforms'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'company_name' => 'required|string|max:100',
            'business_type' => 'required|exists:business_types,id',
            'client_type' => 'required|in:Admin,Reseller,User',
            'email' => 'nullable|email|max:100|unique:companies,email',
            'a_email' => 'nullable|email|max:100|unique:companies,a_email',
            'phone' => 'required|digits:10|unique:companies,phone',
            'a_phone' => 'nullable|digits:10',
            'address_line' => 'nullable|string|max:255',
            'pincode' => 'nullable|string|max:6',
            'country' => 'required|string|max:50',
            'cp_name' => 'nullable|string|max:100',
            'website' => 'nullable|url|max:100',

            'charge_tax' => 'required|boolean',

            'credit_limit' => 'nullable|numeric|required_with:credit_days',
            'credit_days' => 'nullable|numeric|required_with:credit_limit'
        ]);

        try {
            $data = $request->except(['city', 'state', 'gst_file', 'aadhar_file', 'pan_file']);

            $data['account_manager'] = $request->user()->id;

            $company = Company::create($data);

            return ResponseService::successRedirectResponse('company.show', $company->id, 'companyStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    public function edit(Company $company)
    {
        $businesstypes = BusinessType::select('id', 'title')->get();

        $company = [
            'id' => $company->id,
            'company_name' => $company->company_name ?? '',
            'business_type' => $company->business_type ?? '',
            'client_type' => $company->client_type ?? '',
            'email' => $company->email ?? '',
            'a_email' => $company->a_email ?? '',
            'phone' => $company->phone ?? '',
            'a_phone' => $company->a_phone ?? '',
            'address_line' => $company->address_line ?? '',
            'pincode' => $company->pincode ?? '',
            'city' => $company->city ?? '',
            'state' => $company->state ?? '',
            'country' => $company->country ?? '',
            'website' => $company->website ?? '',
            'cp_name' => $company->cp_name ?? '',

            'charge_tax' => $company->charge_tax,

            'credit_limit' => $company->credit_limit,
            'credit_days' => $company->credit_days ?? ''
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
            'client_type' => 'required|in:Admin,Reseller,User',
            'email' => 'nullable|email|max:100|unique:companies,email,' . $company->id,
            'a_email' => 'nullable|email|max:100|unique:companies,a_email,' . $company->id,
            'phone' => 'required|string|size:10|unique:companies,phone,' . $company->id,
            'a_phone' => 'nullable|string|size:10|unique:companies,a_phone,' . $company->id,
            'address_line' => 'nullable|string|max:255',
            'pincode' => 'required|string|max:6',
            'country' => 'required|string|max:50',
            'website' => 'nullable|url|max:100',
            'cp_name' => 'nullable|string|max:100',
            'charge_tax' => 'required|boolean',
            'credit_limit' => 'nullable|numeric',
            'credit_days' => 'nullable|numeric'
        ]);

        try {
            $company->update($request->except(['city', 'state']));
            return ResponseService::successRedirectResponse('company.show', $company->id, 'companyUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function serviceSave(Request $request)
    {
        $request->validate([
            'company_id' => 'required|exists:companies,id',
            'category_id' => 'required|exists:categories,id',
            'platform_id' => 'required|exists:platform_urls,id',
            'username' => 'required|string|max:100',
            'status' => 'required|boolean'
        ]);

        try {
            $company = Company::findOrfail($request->company_id);
            $company->services()->updateOrCreate(
                [
                    'company_id' => $request->company_id,
                    'category_id' => $request->category_id,
                    'platform_id' => $request->platform_id
                ],
                [
                    'username' => $request->username,
                    'status' => $request->status
                ]
            );
            return ResponseService::successResponse('serviceSave');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function serviceDelete($id)
    {
        try {
            CompanyService::findOrfail($id)->delete();
            return ResponseService::successResponse('serviceDelete');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function documentSave(Request $request)
    {
        $request->validate([
            'company_id' => 'required|exists:companies,id',
            'document_type' => 'required|in:aadhar,pan,gst,dlt',
            'document_id' => [
                'required',
                function ($attribute, $value, $fail) use ($request) {
                    $type = $request->input('document_type');

                    $lengthRules = [
                        'aadhar' => 12,
                        'pan' => 10,
                        'gst' => 15,
                        'dlt' => 8,
                    ];

                    if (isset($lengthRules[$type]) && strlen($value) != $lengthRules[$type]) {
                        $fail("The $attribute must be exactly {$lengthRules[$type]} characters for $type.");
                    }
                },
            ],
            'document_file' => 'nullable|mimes:jpeg,png,jpg,pdf|max:2048|required_without:id',
        ]);

        try {

            $document = Document::updateOrCreate(
                [
                    'company_id' => $request->company_id,
                    'document_type' => $request->document_type,
                ],
                [
                    'document_id' => $request->document_id,
                ]
            );

            if ($request->hasFile('document_file')) {
                $document->addMedia($request->file('document_file'))
                    ->toMediaCollection('documents');
            }

            return ResponseService::successResponse('documentSaved');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    public function documentDelete($id)
    {
        try {
            Document::findOrfail($id)->delete();
            return ResponseService::successResponse('documentDelete');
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
