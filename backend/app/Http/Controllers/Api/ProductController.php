<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProductController extends Controller
{
    /**
     * Display a listing of products with optional filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::with(['brand', 'category']);

        // Filtre par catégorie
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filtre par marque
        if ($request->has('brand_id')) {
            $query->where('brand_id', $request->brand_id);
        }

        // Recherche par code-barres
        if ($request->has('barcode')) {
            $query->where('barcode', $request->barcode);
        }

        // Recherche par nom
        if ($request->has('query')) {
            $query->where('name', 'like', '%' . $request->input('query') . '%');
        }

        $products = $query->paginate(15);

        return response()->json([
            'data' => $products->items(),
            'pagination' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Search products by name, barcode, or category
     */
    public function search(Request $request): JsonResponse
    {
        $request->validate([
            'query' => 'required|string|min:2',
        ]);

        $searchQuery = $request->input('query');
        
        $query = Product::with(['brand', 'category'])
            ->where(function ($q) use ($searchQuery) {
                $q->where('name', 'like', '%' . $searchQuery . '%')
                    ->orWhere('barcode', 'like', '%' . $searchQuery . '%')
                    ->orWhere('composition', 'like', '%' . $searchQuery . '%');
            });

        $products = $query->paginate(15);

        return response()->json([
            'data' => $products->items(),
            'pagination' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }

    /**
     * Store a newly created product (admin only)
     */
    public function store(Request $request): JsonResponse
    {
        // Log pour debug
        \Log::info('Tentative d\'ajout de produit', [
            'user_id' => $request->user()?->id,
            'user_email' => $request->user()?->email,
            'data' => $request->all(),
        ]);

        $request->validate([
            'name' => 'required|string|max:255',
            'brand_id' => 'required|exists:brands,id',
            'category_id' => 'required|exists:categories,id',
            'barcode' => 'nullable|string|unique:products,barcode',
            'composition' => 'required|string',
            'additives' => 'nullable|string',
            'nutrition_score' => 'required|string|in:A,B,C,D,E',
            'color_code' => 'required|string|in:green,orange,red',
            'image_url' => 'nullable|url',
        ]);

        try {
            $product = Product::create($request->all());
            
            \Log::info('Produit créé avec succès', [
                'product_id' => $product->id,
                'product_name' => $product->name,
            ]);

            return response()->json([
                'message' => 'Produit créé avec succès',
                'data' => $product->load(['brand', 'category']),
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Erreur lors de la création du produit', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return response()->json([
                'message' => 'Erreur lors de la création du produit',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified product
     */
    public function show(string $id): JsonResponse
    {
        $product = Product::with(['brand', 'category'])->findOrFail($id);

        return response()->json([
            'data' => $product,
        ]);
    }

    /**
     * Update the specified product (admin only)
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'brand_id' => 'sometimes|exists:brands,id',
            'category_id' => 'sometimes|exists:categories,id',
            'barcode' => 'nullable|string|unique:products,barcode,' . $id,
            'composition' => 'sometimes|string',
            'additives' => 'nullable|string',
            'nutrition_score' => 'sometimes|string|in:A,B,C,D,E',
            'color_code' => 'sometimes|string|in:green,orange,red',
            'image_url' => 'nullable|url',
        ]);

        $product->update($request->all());

        return response()->json([
            'message' => 'Produit mis à jour avec succès',
            'data' => $product->load(['brand', 'category']),
        ]);
    }

    /**
     * Remove the specified product (admin only)
     */
    public function destroy(string $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json([
            'message' => 'Produit supprimé avec succès',
        ]);
    }
}
