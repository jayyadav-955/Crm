<?php

namespace App\Http\Controllers;

use App\Models\BusinessType;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BusinesstypeController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $businesstypes = BusinessType::get();
        return Inertia::render('configuration/BusinessType', compact('businesstypes'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            BusinessType::create($request->all());
            ResponseService::successResponse('businesstypeStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, BusinessType $businessType)
    {
        $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            $businessType->update($request->all());
            ResponseService::successResponse('businesstypeUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(BusinessType $businessType)
    {
        try {
            $businessType->delete();
            ResponseService::successResponse('businesstypeDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
