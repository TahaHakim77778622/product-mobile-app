<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Créer un utilisateur admin
        User::create([
            'name' => 'Admin',
            'email' => 'admin@productinfo.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Créer un utilisateur normal
        User::create([
            'name' => 'User Test',
            'email' => 'user@productinfo.com',
            'password' => Hash::make('password'),
            'role' => 'user',
        ]);

        // Créer des produits marocains
        $this->call(MoroccanProductsSeeder::class);

        $this->command->info('✅ Base de données remplie avec succès !');
        $this->command->info('👤 Admin: admin@productinfo.com / password');
        $this->command->info('👤 User: user@productinfo.com / password');
    }
}
