<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class BrandController extends Controller
{
    /**
     * Display a listing of brands
     */
    public function index(): JsonResponse
    {
        $brands = Brand::all();

        return response()->json([
            'data' => $brands,
        ]);
    }

    /**
     * Store a newly created brand (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:brands,name',
            'description' => 'nullable|string',
        ]);

        $brand = Brand::create($request->all());

        return response()->json([
            'message' => 'Marque créée avec succès',
            'data' => $brand,
        ], 201);
    }

    /**
     * Display the specified brand
     */
    public function show(string $id): JsonResponse
    {
        $brand = Brand::with('products')->findOrFail($id);

        return response()->json([
            'data' => $brand,
        ]);
    }

    /**
     * Update the specified brand (admin only)
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $brand = Brand::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255|unique:brands,name,' . $id,
            'description' => 'nullable|string',
        ]);

        $brand->update($request->all());

        return response()->json([
            'message' => 'Marque mise à jour avec succès',
            'data' => $brand,
        ]);
    }

    /**
     * Remove the specified brand (admin only)
     */
    public function destroy(string $id): JsonResponse
    {
        $brand = Brand::findOrFail($id);
        $brand->delete();

        return response()->json([
            'message' => 'Marque supprimée avec succès',
        ]);
    }
}
