<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class FavoriteController extends Controller
{
    /**
     * Get all favorites for the authenticated user.
     */
    public function index(): JsonResponse
    {
        $user = Auth::user();
        
        $favorites = Favorite::where('user_id', $user->id)
            ->with('product.brand', 'product.category')
            ->orderBy('created_at', 'desc')
            ->get();

        $products = $favorites->map(function ($favorite) {
            return $favorite->product;
        });

        return response()->json([
            'data' => $products,
            'count' => $products->count(),
        ]);
    }

    /**
     * Add a product to favorites.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $user = Auth::user();

        // Vérifier si le favori existe déjà
        $existingFavorite = Favorite::where('user_id', $user->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($existingFavorite) {
            return response()->json([
                'message' => 'Ce produit est déjà dans vos favoris',
                'data' => $existingFavorite->load('product'),
            ], 200);
        }

        $favorite = Favorite::create([
            'user_id' => $user->id,
            'product_id' => $request->product_id,
        ]);

        $favorite->load('product.brand', 'product.category');

        return response()->json([
            'message' => 'Produit ajouté aux favoris',
            'data' => $favorite->product,
        ], 201);
    }

    /**
     * Remove a product from favorites.
     */
    public function destroy(int $productId): JsonResponse
    {
        $user = Auth::user();

        $favorite = Favorite::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->first();

        if (!$favorite) {
            return response()->json([
                'message' => 'Ce produit n\'est pas dans vos favoris',
            ], 404);
        }

        $favorite->delete();

        return response()->json([
            'message' => 'Produit retiré des favoris',
        ], 200);
    }

    /**
     * Check if a product is favorited by the user.
     */
    public function check(int $productId): JsonResponse
    {
        $user = Auth::user();

        $isFavorite = Favorite::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->exists();

        return response()->json([
            'is_favorite' => $isFavorite,
        ]);
    }

    /**
     * Toggle favorite status (add if not exists, remove if exists).
     */
    public function toggle(Request $request): JsonResponse
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $user = Auth::user();
        $productId = $request->product_id;

        $favorite = Favorite::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->first();

        if ($favorite) {
            // Retirer des favoris
            $favorite->delete();
            return response()->json([
                'message' => 'Produit retiré des favoris',
                'is_favorite' => false,
            ], 200);
        } else {
            // Ajouter aux favoris
            $favorite = Favorite::create([
                'user_id' => $user->id,
                'product_id' => $productId,
            ]);
            $favorite->load('product.brand', 'product.category');
            
            return response()->json([
                'message' => 'Produit ajouté aux favoris',
                'data' => $favorite->product,
                'is_favorite' => true,
            ], 201);
        }
    }
}
