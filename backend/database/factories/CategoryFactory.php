<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Category>
 */
class CategoryFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $categories = [
            'Boissons', 'Snacks', 'Produits laitiers', 'Céréales',
            'Chocolats', 'Biscuits', 'Conserves', 'Fruits et légumes',
            'Viandes', 'Poissons', 'Épicerie', 'Hygiène',
        ];

        return [
            'name' => fake()->unique()->randomElement($categories),
            'description' => fake()->optional()->sentence(),
        ];
    }
}
