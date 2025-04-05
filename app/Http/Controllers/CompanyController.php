<?php

namespace App\Http\Controllers;

use App\Models\BusinessType;
use App\Models\Category;
use App\Models\Company;
use App\Models\CompanyService;
use App\Models\FcmToken;
use App\Models\PlatformUrl;
use App\Notifications\UserNotification;
use App\Services\FirebaseNotificationService;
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
        $user = Auth::user();
        $perPage = $request->input('perpage', 10);

        $companies = QueryBuilder::for(Company::class)
            ->allowedFilters(array_merge([
                AllowedFilter::scope('search', 'company_search'),
                AllowedFilter::exact('business_type', 'business_type'),
            ]))
            ->with([
                'businessType:id,title',
                'cityState'
            ]);

        return response()->json(paginateResponse($companies, $perPage));
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $business_types = BusinessType::select('id', 'title')->get();
        return Inertia::render('company/Index', compact('business_types'));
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
            ->with(['accountManager:id,name', 'services', 'services.category:id,title', 'services.platform:id,link', 'businessType:id,title', 'cityState'])
            ->firstOrFail();
        $company->append('attachments')->get();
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
            'pincode' => 'required|string|max:6',
            'country' => 'required|string|max:50',
            'cp_name' => 'nullable|string|max:100',
            'website' => 'nullable|url|max:100',

            'aadhar_no' => 'nullable|string|size:12|unique:companies,aadhar_no',
            'aadhar_file' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048|required_with:aadhar_no',

            // Ensure at least one of PAN or GST is provided
            // 'gst_no' => 'nullable|string|size:15|unique:companies,gst_no|required_without:pan_no',
            // 'pan_no' => 'nullable|string|size:10|unique:companies,pan_no|required_without:gst_no',

            'gst_no' => 'nullable|string|size:15|unique:companies,gst_no',
            'pan_no' => 'nullable|string|size:10|unique:companies,pan_no',

            // Ensure at least one document file is provided if PAN or GST is missing
            'gst_file' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048|required_with:gst_no',
            'pan_file' => 'nullable|file|mimes:jpeg,png,jpg,pdf|max:2048|required_with:pan_no',

            'credit_limit' => 'nullable|numeric|required_with:credit_days',
            'credit_days' => 'nullable|numeric|required_with:credit_limit'
        ]);

        try {
            $data = $request->except(['city', 'state', 'gst_file', 'aadhar_file', 'pan_file']);

            $data['account_manager'] = $request->user()->id;

            $company = Company::create($data);

            if ($request->hasFile('gst_file')) {
                $company->addMedia($request->file('gst_file'))
                    ->toMediaCollection('gst_certificates');
            }

            if ($request->hasFile('aadhar_file')) {
                $company->addMedia($request->file('aadhar_file'))
                    ->toMediaCollection('aadhar_cards');
            }

            if ($request->hasFile('pan_file')) {
                $company->addMedia($request->file('pan_file'))
                    ->toMediaCollection('pan_cards');
            }

            return ResponseService::successRedirectResponse('company.index', 'companyStore');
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
            'gst_no' => $company->gst_no ?? '',
            'aadhar_no' => $company->aadhar_no ?? '',
            'pan_no' => $company->pan_no ?? '',
            'website' => $company->website ?? '',
            'cp_name' => $company->cp_name ?? '',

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
            'gst_no' => 'nullable|string|size:15|unique:companies,gst_no,' . $company->id,
            'aadhar_no' => 'nullable|string|size:12|unique:companies,aadhar_no,' . $company->id,
            'pan_no' => 'nullable|string|size:10|unique:companies,pan_no,' . $company->id,
            'website' => 'nullable|url|max:100',
            'cp_name' => 'nullable|string|max:100',

            'credit_limit' => 'nullable|numeric',
            'credit_days' => 'nullable|numeric'
        ]);

        try {
            $company->update($request->except(['city', 'state', 'gst_file', 'aadhar_file', 'pan_file']));
            return ResponseService::successRedirectResponse('company.index', 'companyUpdate');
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
