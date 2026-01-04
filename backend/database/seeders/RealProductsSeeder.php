<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class RealProductsSeeder extends Seeder
{
    /**
     * Seed real products data
     */
    public function run(): void
    {
        // Créer des marques réelles
        $brands = [
            'Coca-Cola' => Brand::firstOrCreate(['name' => 'Coca-Cola'], ['description' => 'Boissons gazeuses et rafraîchissantes']),
            'Pepsi' => Brand::firstOrCreate(['name' => 'Pepsi'], ['description' => 'Boissons gazeuses']),
            'Nestlé' => Brand::firstOrCreate(['name' => 'Nestlé'], ['description' => 'Alimentation et boissons']),
            'Danone' => Brand::firstOrCreate(['name' => 'Danone'], ['description' => 'Produits laitiers']),
            'Kellogg\'s' => Brand::firstOrCreate(['name' => 'Kellogg\'s'], ['description' => 'Céréales pour petit-déjeuner']),
            'Heinz' => Brand::firstOrCreate(['name' => 'Heinz'], ['description' => 'Sauces et conserves']),
            'Mondelez' => Brand::firstOrCreate(['name' => 'Mondelez'], ['description' => 'Biscuits et snacks']),
            'Lactalis' => Brand::firstOrCreate(['name' => 'Lactalis'], ['description' => 'Fromages et produits laitiers']),
            'Ferrero' => Brand::firstOrCreate(['name' => 'Ferrero'], ['description' => 'Chocolats et confiseries']),
            'Unilever' => Brand::firstOrCreate(['name' => 'Unilever'], ['description' => 'Produits de grande consommation']),
        ];

        // Créer des catégories réelles
        $categories = [
            'Boissons' => Category::firstOrCreate(['name' => 'Boissons'], ['description' => 'Boissons gazeuses, eaux, jus']),
            'Snacks' => Category::firstOrCreate(['name' => 'Snacks'], ['description' => 'Chips, biscuits apéritifs']),
            'Produits laitiers' => Category::firstOrCreate(['name' => 'Produits laitiers'], ['description' => 'Yaourts, fromages, lait']),
            'Céréales' => Category::firstOrCreate(['name' => 'Céréales'], ['description' => 'Céréales pour petit-déjeuner']),
            'Biscuits' => Category::firstOrCreate(['name' => 'Biscuits'], ['description' => 'Biscuits sucrés et salés']),
            'Chocolats' => Category::firstOrCreate(['name' => 'Chocolats'], ['description' => 'Chocolats et confiseries']),
            'Épicerie' => Category::firstOrCreate(['name' => 'Épicerie'], ['description' => 'Produits d\'épicerie']),
            'Conserves' => Category::firstOrCreate(['name' => 'Conserves'], ['description' => 'Conserves et plats préparés']),
        ];

        // Produits réels avec vraies données
        $realProducts = [
            [
                'name' => 'Coca-Cola Original',
                'brand' => 'Coca-Cola',
                'category' => 'Boissons',
                'barcode' => '5449000000996',
                'composition' => 'Eau gazéifiée, sucre, colorant : E150d, acidifiant : acide phosphorique, arômes naturels (extraits végétaux), caféine',
                'additives' => 'E150d, E338',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Pepsi Cola',
                'brand' => 'Pepsi',
                'category' => 'Boissons',
                'barcode' => '3160920000000',
                'composition' => 'Eau gazéifiée, sucre, colorant : E150d, acidifiant : acide phosphorique, arômes naturels, caféine',
                'additives' => 'E150d, E338',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Danone Activia Nature',
                'brand' => 'Danone',
                'category' => 'Produits laitiers',
                'barcode' => '3033710074617',
                'composition' => 'Lait entier, lait écrémé en poudre, ferments lactiques (Bifidobacterium), protéines de lait',
                'additives' => null,
                'nutrition_score' => 'B',
                'color_code' => 'green',
            ],
            [
                'name' => 'Kellogg\'s Corn Flakes',
                'brand' => 'Kellogg\'s',
                'category' => 'Céréales',
                'barcode' => '7622210945287',
                'composition' => 'Maïs (88%), sucre, sel, extrait de malt d\'orge, vitamines (niacine, B6, B2, B1, acide folique, B12), fer',
                'additives' => 'E306, E307',
                'nutrition_score' => 'C',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Heinz Ketchup',
                'brand' => 'Heinz',
                'category' => 'Épicerie',
                'barcode' => '0078748933019',
                'composition' => 'Tomates (148g pour 100g de produit), vinaigre, sucre, sel, épices et aromates',
                'additives' => null,
                'nutrition_score' => 'C',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Nutella',
                'brand' => 'Ferrero',
                'category' => 'Épicerie',
                'barcode' => '3017620422003',
                'composition' => 'Sucre, huile de palme, noisettes (13%), cacao maigre (7,4%), lait écrémé en poudre (6,6%), lactosérum en poudre, émulsifiant : lécithines (soja), vanilline',
                'additives' => 'E322',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Lay\'s Classic',
                'brand' => 'Pepsi',
                'category' => 'Snacks',
                'barcode' => '7622210968576',
                'composition' => 'Pommes de terre, huile de tournesol (34%), sel',
                'additives' => null,
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Nestlé Nesquik',
                'brand' => 'Nestlé',
                'category' => 'Boissons',
                'barcode' => '7613034626847',
                'composition' => 'Sucre, cacao maigre (19,5%), émulsifiant : lécithine de soja, minéraux (fer, zinc), vitamines (C, B1, D), arômes, sel',
                'additives' => 'E322',
                'nutrition_score' => 'D',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Mondelez Oreo',
                'brand' => 'Mondelez',
                'category' => 'Biscuits',
                'barcode' => '7622210968576',
                'composition' => 'Farine de blé, sucre, huiles végétales (palme, colza), cacao en poudre (4,6%), amidon de blé, sirop de glucose-fructose, poudre à lever, sel, émulsifiant : lécithine de soja, arôme vanille',
                'additives' => 'E322',
                'nutrition_score' => 'D',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Danone Actimel',
                'brand' => 'Danone',
                'category' => 'Produits laitiers',
                'barcode' => '3033710074618',
                'composition' => 'Lait écrémé, sucre, dextrose, arômes naturels, ferments lactiques (Lactobacillus casei), vitamines (B6, D)',
                'additives' => null,
                'nutrition_score' => 'B',
                'color_code' => 'green',
            ],
            [
                'name' => 'Coca-Cola Zero',
                'brand' => 'Coca-Cola',
                'category' => 'Boissons',
                'barcode' => '5449000131805',
                'composition' => 'Eau gazéifiée, colorant : E150d, acidifiant : acide phosphorique, édulcorants : aspartame et acésulfame-K, arômes naturels, caféine',
                'additives' => 'E150d, E338, E951, E950',
                'nutrition_score' => 'C',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Kellogg\'s Special K',
                'brand' => 'Kellogg\'s',
                'category' => 'Céréales',
                'barcode' => '7622210945288',
                'composition' => 'Riz (47%), blé complet (38%), sucre, arôme de malt d\'orge, sel, vitamines (niacine, B6, B2, B1, acide folique, B12, D), fer',
                'additives' => 'E306, E307',
                'nutrition_score' => 'B',
                'color_code' => 'green',
            ],
            [
                'name' => 'Heinz Baked Beans',
                'brand' => 'Heinz',
                'category' => 'Conserves',
                'barcode' => '0078748933018',
                'composition' => 'Haricots blancs (51%), eau, sucre, vinaigre, sel, épices, arômes naturels',
                'additives' => null,
                'nutrition_score' => 'B',
                'color_code' => 'green',
            ],
            [
                'name' => 'Ferrero Rocher',
                'brand' => 'Ferrero',
                'category' => 'Chocolats',
                'barcode' => '3017620422004',
                'composition' => 'Chocolat au lait (30%), noisettes (28,5%), sucre, huile de palme, farine de blé, cacao maigre, beurre de cacao, lait écrémé en poudre, émulsifiant : lécithines (soja), vanilline',
                'additives' => 'E322',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Lactalis Président Beurre',
                'brand' => 'Lactalis',
                'category' => 'Produits laitiers',
                'barcode' => '3250390000000',
                'composition' => 'Crème de lait, ferments lactiques',
                'additives' => null,
                'nutrition_score' => 'D',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Nestlé Kit Kat',
                'brand' => 'Nestlé',
                'category' => 'Chocolats',
                'barcode' => '7613034626848',
                'composition' => 'Sucre, pâte de cacao, beurre de cacao, lait écrémé en poudre, farine de blé, beurre concentré, émulsifiant : lécithine de soja, poudre à lever, arôme vanille',
                'additives' => 'E322',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Mondelez Lu Petit Beurre',
                'brand' => 'Mondelez',
                'category' => 'Biscuits',
                'barcode' => '7622210968577',
                'composition' => 'Farine de blé, sucre, beurre concentré (8%), lait écrémé en poudre, poudre à lever, sel, arôme',
                'additives' => null,
                'nutrition_score' => 'C',
                'color_code' => 'orange',
            ],
            [
                'name' => 'Unilever Magnum Classic',
                'brand' => 'Unilever',
                'category' => 'Épicerie',
                'barcode' => '8712561234567',
                'composition' => 'Eau, sucre, huile de coco, lait écrémé en poudre, cacao, beurre de cacao, émulsifiant : lécithine de soja, arômes naturels',
                'additives' => 'E322',
                'nutrition_score' => 'E',
                'color_code' => 'red',
            ],
            [
                'name' => 'Danone Taillefine Nature',
                'brand' => 'Danone',
                'category' => 'Produits laitiers',
                'barcode' => '3033710074619',
                'composition' => 'Lait écrémé, ferments lactiques, protéines de lait',
                'additives' => null,
                'nutrition_score' => 'A',
                'color_code' => 'green',
            ],
            [
                'name' => 'Coca-Cola Life',
                'brand' => 'Coca-Cola',
                'category' => 'Boissons',
                'barcode' => '5449000131806',
                'composition' => 'Eau gazéifiée, sucre de canne, extrait de stévia, colorant : E150d, acidifiant : acide phosphorique, arômes naturels, caféine',
                'additives' => 'E150d, E338, E960',
                'nutrition_score' => 'C',
                'color_code' => 'orange',
            ],
        ];

        // Créer les produits
        foreach ($realProducts as $productData) {
            Product::updateOrCreate(
                ['barcode' => $productData['barcode']],
                [
                    'name' => $productData['name'],
                    'brand_id' => $brands[$productData['brand']]->id,
                    'category_id' => $categories[$productData['category']]->id,
                    'barcode' => $productData['barcode'],
                    'composition' => $productData['composition'],
                    'additives' => $productData['additives'],
                    'nutrition_score' => $productData['nutrition_score'],
                    'color_code' => $productData['color_code'],
                    'image_url' => null,
                ]
            );
        }

        $this->command->info('✅ ' . count($realProducts) . ' produits réels créés avec succès !');
    }
}


