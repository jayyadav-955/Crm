<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Services\ResponseService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $categories = Category::get();
        return Inertia::render('configuration/Category', compact('categories'));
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
            Category::create($request->all());
            ResponseService::successResponse('categoryStore');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Category $category)
    {
        $request->validate([
            'title' => 'required|max:100'
        ]);

        try {
            $category->update($request->all());
            ResponseService::successResponse('categoryUpdate');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Category $category)
    {
        try {
            $category->delete();
            ResponseService::successResponse('categoryDelete');
        } catch (\Throwable $e) {
            ResponseService::errorResponse($e);
        }
    }
}
