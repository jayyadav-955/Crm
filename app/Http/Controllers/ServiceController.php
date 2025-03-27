<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Service;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ServiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categories = Category::get();
        $services = Service::with('category')->get();
        return Inertia::render('configuration/Service', compact('categories', 'services'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'title' => 'required|string|max:100',
            'price' => 'required|numeric|min:0',
        ]);

        try {
            Service::create($request->all());
            ResponseService::successResponse('serviceStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Service $service)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'title' => 'required|string|max:100',
            'price' => 'required|numeric|min:0',
        ]);

        try {
            $service->update($request->all());
            return ResponseService::successResponse('serviceUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Service $service)
    {
        try {
            $service->delete();
            ResponseService::successResponse('serviceDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
