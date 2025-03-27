<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\PlatformUrl;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PlatformUrlController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categories = Category::get();
        $urls = PlatformUrl::with('category')->get();
        return Inertia::render('configuration/PlatformUrl', compact('categories', 'urls'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'link' => 'required|string|max:100',
        ]);

        try {
            PlatformUrl::create($request->all());
            ResponseService::successResponse('urlStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, PlatformUrl $platformUrl)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'link' => 'required|string|max:100',
        ]);

        try {
            $platformUrl->update($request->all());
            return ResponseService::successResponse('urlUpdate');
        } catch (\Throwable $e) {
            return ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(PlatformUrl $platformUrl)
    {
        try {
            $platformUrl->delete();
            ResponseService::successResponse('urlDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
