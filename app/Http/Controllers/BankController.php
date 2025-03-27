<?php

namespace App\Http\Controllers;

use App\Models\Bank;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BankController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $banks = Bank::get();
        return Inertia::render('configuration/Bank', compact('banks'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'bank_name'           => 'required|string|max:100',
            'branch_name'         => 'nullable|string|max:100',
            'ifsc_code'           => 'nullable|string|max:50',
            'account_number'      => 'nullable|string|unique:banks,account_number|max:50',
            'account_holder_name' => 'nullable|string|max:100',
            'status'              => 'required|boolean'
        ]);

        try {
            Bank::create($request->all());
            ResponseService::successResponse('bankStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Bank $bank)
    {
        $request->validate([
            'bank_name'           => 'required|string|max:100',
            'branch_name'         => 'nullable|string|max:100',
            'ifsc_code'           => 'nullable|string|max:50',
            'account_number'      => 'nullable|string|max:50|unique:banks,account_number,' . $bank->id,
            'account_holder_name' => 'nullable|string|max:100',
            'status'              => 'required|boolean'
        ]);

        try {
            $bank->update($request->all());
            ResponseService::successResponse('bankUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Bank $bank)
    {
        try {
            $bank->delete();
            ResponseService::successResponse('bankDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
