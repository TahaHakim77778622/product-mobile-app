<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $nutritionScores = ['A', 'B', 'C', 'D', 'E'];
        $colorCodes = ['green', 'orange', 'red'];
        
        // Générer un code-barres EAN-13 valide
        $barcode = fake()->ean13();

        $compositions = [
            'Eau, sucre, acide citrique, arômes naturels',
            'Farine de blé, sucre, huile de palme, cacao, sel',
            'Lait entier, crème, ferments lactiques',
            'Céréales complètes, sucre, miel, vitamines',
            'Chocolat noir, sucre, beurre de cacao, vanille',
        ];

        $additives = [
            'E202, E300, E330',
            'E322, E471, E476',
            null,
            'E300, E306, E307',
            'E322, E476',
        ];

        return [
            'name' => fake()->words(3, true),
            'brand_id' => Brand::factory(),
            'category_id' => Category::factory(),
            'barcode' => $barcode,
            'composition' => fake()->randomElement($compositions),
            'additives' => fake()->randomElement($additives),
            'nutrition_score' => fake()->randomElement($nutritionScores),
            'color_code' => fake()->randomElement($colorCodes),
            'image_url' => fake()->optional()->imageUrl(400, 400, 'food'),
        ];
    }
}
