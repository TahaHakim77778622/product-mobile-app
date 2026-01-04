import axios from 'axios';

interface OpenFoodFactsProduct {
  code: string;
  product?: {
    product_name?: string;
    product_name_fr?: string;
    brands?: string;
    categories?: string;
    ingredients_text?: string;
    ingredients_text_fr?: string;
    additives_tags?: string[];
    nutriscore_grade?: string;
    image_url?: string;
    image_front_url?: string;
  };
  status: number;
  status_verbose: string;
}

/**
 * Service pour récupérer les informations de produits depuis Open Food Facts
 */
export const openFoodFactsService = {
  /**
   * Récupérer les informations d'un produit par son code-barres
   */
  async getProductByBarcode(barcode: string): Promise<OpenFoodFactsProduct | null> {
    try {
      const response = await axios.get<OpenFoodFactsProduct>(
        `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
        {
          timeout: 10000, // 10 secondes de timeout (augmenté)
          headers: {
            'User-Agent': 'ProductInfo-Mobile/1.0',
          },
          // Désactiver la validation SSL en cas de problème
          validateStatus: (status) => status < 500,
        }
      );

      if (response.data && response.data.status === 1 && response.data.product) {
        return response.data;
      }

      return null;
    } catch (error: any) {
      // Ne pas afficher l'erreur si c'est juste un timeout ou réseau
      // C'est normal que Open Food Facts ne soit pas toujours accessible
      if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
        console.log('⚠️ Open Food Facts non accessible (timeout ou réseau)');
      } else {
        console.error('Erreur Open Food Facts:', error.message || error);
      }
      return null;
    }
  },

  /**
   * Convertir le score Nutri-Score en notre format
   */
  convertNutriScore(grade?: string): 'A' | 'B' | 'C' | 'D' | 'E' {
    if (!grade) return 'C';
    const upperGrade = grade.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E'].includes(upperGrade)) {
      return upperGrade as 'A' | 'B' | 'C' | 'D' | 'E';
    }
    return 'C';
  },

  /**
   * Convertir le score Nutri-Score en code couleur
   */
  convertColorCode(grade?: string): 'green' | 'orange' | 'red' {
    if (!grade) return 'orange';
    const upperGrade = grade.toUpperCase();
    if (upperGrade === 'A' || upperGrade === 'B') return 'green';
    if (upperGrade === 'C') return 'orange';
    return 'red'; // D ou E
  },

  /**
   * Formater les additifs
   */
  formatAdditives(additivesTags?: string[]): string | null {
    if (!additivesTags || additivesTags.length === 0) return null;
    
    // Filtrer et formater les codes d'additifs (ex: en:e202 -> E202)
    const additives = additivesTags
      .filter(tag => tag.startsWith('en:e'))
      .map(tag => tag.replace('en:e', 'E'))
      .join(', ');
    
    return additives || null;
  },
};

