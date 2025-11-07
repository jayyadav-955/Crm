<?php

namespace App\Http\Controllers;

use App\Models\companyjourney;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\NewSalesCrmM;
use App\Services\ResponseService;
use Spatie\QueryBuilder\QueryBuilder;


class NewSalesCrm extends Controller
{
    public function index()
    {

        $users = User::get();
        return Inertia::render('Newsales/Index', compact('users'));
    }

    public function store(Request $request)
    {
        // Validate and store the new sale
// dd($request->all());
        $request->validate([
            'company' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string|max:255',
            'phone' => 'required|string|max:10',
            'revenue' => 'required|numeric',
            'designation' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:255',
            'product' => 'required|string|max:255',
            'companyType' => 'required|string|max:255',
        ]);
        
        try {
            $newCompany = NewSalesCrmM::create([
                
                'company' => $request->company,
                'name' => $request->name,
                'user_id' => auth()->id(),
                'email' => $request->email,
                'address' => $request->address,
                'phone' => $request->phone,
                'revenue' => $request->revenue,
                'designation' => $request->designation,
                'description' => $request->description,
                'product' => $request->product,
                'created_by' => auth()->id(),
                'status' => 'active',
                'linkedin' => $request->linkedin,
                'website' => $request->website,
                'company_type' => $request->companyType, // Store the company type
                'updated_by' => null

            ]);
            companyjourney::create([
                'company_id' => $newCompany->id,
                'journey' => 'Interested', // default journey
                'user_id' => auth()->id(),
                'created_at' => now(),
                'updated_at' => null
            ]);
            ResponseService::successResponse('Lead created successfully.');
        } catch (\Exception $e) {
            logger()->error('Error creating new sale: ' . $e->getMessage());
            ResponseService::errorResponse($e);
        }

        return redirect()->route('newsales.index')->with('success', 'Sale created successfully.');
    }
    public function fetch(Request $request)
    {
        try {
            $perPage = $request->input('perpage', 12);

            $sales = QueryBuilder::for(NewSalesCrmM::class)
                ->with('companyJourney')
                 ->orderBy('created_at', 'desc');

            $data = paginateResponse($sales, $perPage);

            // 🛠 Map over 'items' instead of 'data'
            $data['items'] = collect($data['items'])->map(function ($item) {
               
                return [
                    'id' => $item->id,
                    'company' => $item->company,
                    'name' => $item->name,
                    'email' => $item->email,
                    'address' => $item->address,
                    'phone' => $item->phone,
                    'revenue' => $item->revenue,
                    'designation' => $item->designation,
                    'description' => $item->description,
                    'product' => $item->product,
                    'created_at' => $item->created_at,
                    'linkedin' => $item->linkedin,
                    'website' => $item->website,
                    'companyType' => $item->company_type,
                    'status' => $item->companyJourney->journey ?? null,
                ];
            });



            return response()->json($data);
        } catch (\Exception $e) {
            logger()->error('Error fetching sales: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to fetch sales data.'], 500);
        }
    }

    public function update(Request $request)
    {

        $sale = NewSalesCrmM::findOrFail($request->id);

        $request->validate([

            'company' => 'required|string|max:255',
            'name' => 'required|string|max:255',
            'email' => 'nullable|email|max:255',
            'address' => 'nullable|string|max:255',
            'phone' => 'required|string|max:10',
            'revenue' => 'required|numeric',
            'designation' => 'nullable|string|max:255',
            'description' => 'nullable|string|max:255',
            'product' => 'required|string|max:255',
            'companyType' => 'required|string|max:255',
        ]);

        try {

            $sale->update([
                'company' => $request->company,
                
                'name' => $request->name,
                'email' => $request->email,
                'address' => $request->address,
                'phone' => $request->phone,
                'revenue' => $request->revenue,
                'designation' => $request->designation,
                'description' => $request->description,
                'product' => $request->product,
                'updated_by' => auth()->id(),
                'updated_at' => now(),
                'company_type' => $request->companyType, // Update the company type
                'linkedin' => $request->linkedin,
                'website' => $request->website,
            ]);
            return ResponseService::successResponse('Lead updated successfully.');
        } catch (\Exception $e) {
            logger()->error('Error updating new sale: ' . $e->getMessage());
            return ResponseService::errorResponse($e);
        }

        return redirect()->route('newsales.index')->with('success', 'Sale updated successfully.');
    }


}
