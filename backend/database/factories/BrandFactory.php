<?php

namespace Database\Factories;

use App\Models\Brand;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Brand>
 */
class BrandFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $brands = [
            'Coca-Cola', 'Pepsi', 'Nestlé', 'Danone', 'Unilever',
            'Kellogg\'s', 'Heinz', 'Mars', 'Ferrero', 'Mondelez',
            'L\'Oréal', 'Procter & Gamble', 'Johnson & Johnson',
        ];

        return [
            'name' => fake()->unique()->randomElement($brands),
            'description' => fake()->optional()->sentence(),
        ];
    }
}
