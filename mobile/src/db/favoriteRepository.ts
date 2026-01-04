import db from './database';
import { Product } from '../types/Product';

// Ajouter un produit aux favoris locaux
export const addLocalFavorite = (productId: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      db.runSync(
        'INSERT OR IGNORE INTO favorites (product_id) VALUES (?)',
        [productId]
      );
      resolve();
    } catch (error) {
      console.error('Erreur ajout favori local:', error);
      reject(error);
    }
  });
};

// Retirer un produit des favoris locaux
export const removeLocalFavorite = (productId: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      db.runSync('DELETE FROM favorites WHERE product_id = ?', [productId]);
      resolve();
    } catch (error) {
      console.error('Erreur suppression favori local:', error);
      reject(error);
    }
  });
};

// Récupérer tous les favoris locaux
export const getLocalFavorites = (): Promise<number[]> => {
  return new Promise((resolve, reject) => {
    try {
      const rows = db.getAllSync<{ product_id: number }>('SELECT product_id FROM favorites');
      const productIds = rows.map((row) => row.product_id);
      resolve(productIds);
    } catch (error) {
      console.error('Erreur récupération favoris locaux:', error);
      reject(error);
    }
  });
};

// Vérifier si un produit est en favoris local
export const isLocalFavorite = (productId: number): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    try {
      const rows = db.getAllSync<{ count: number }>(
        'SELECT COUNT(*) as count FROM favorites WHERE product_id = ?',
        [productId]
      );
      resolve(rows[0]?.count > 0);
    } catch (error) {
      console.error('Erreur vérification favori local:', error);
      reject(error);
    }
  });
};

// Récupérer les produits favoris avec leurs détails
export const getLocalFavoriteProducts = async (): Promise<Product[]> => {
  try {
    const favoriteIds = await getLocalFavorites();
    if (favoriteIds.length === 0) {
      return [];
    }

    // Récupérer les produits depuis la table products
    const placeholders = favoriteIds.map(() => '?').join(',');
    const rows = db.getAllSync<Product & { brand_name: string | null; category_name: string | null }>(
      `SELECT * FROM products WHERE id IN (${placeholders})`,
      favoriteIds
    );

    return rows.map((item) => ({
      id: item.id,
      name: item.name,
      brand_id: item.brand_id,
      category_id: item.category_id,
      barcode: item.barcode,
      composition: item.composition,
      additives: item.additives,
      nutrition_score: item.nutrition_score as 'A' | 'B' | 'C' | 'D' | 'E',
      color_code: item.color_code as 'green' | 'orange' | 'red',
      image_url: item.image_url,
      created_at: item.created_at,
      updated_at: item.updated_at,
      brand: item.brand_name
        ? { id: item.brand_id, name: item.brand_name, description: null, created_at: '', updated_at: '' }
        : undefined,
      category: item.category_name
        ? { id: item.category_id, name: item.category_name, description: null, created_at: '', updated_at: '' }
        : undefined,
    }));
  } catch (error) {
    console.error('Erreur récupération produits favoris locaux:', error);
    throw error;
  }
};

// Synchroniser les favoris locaux avec l'API
export const syncFavorites = async (favoriteProducts: Product[]): Promise<void> => {
  try {
    // Vider la table favorites
    db.runSync('DELETE FROM favorites');

    // Ajouter les nouveaux favoris
    const { saveProduct } = await import('./productRepository');
    for (const product of favoriteProducts) {
      await addLocalFavorite(product.id);
      // S'assurer que le produit est aussi dans la table products
      await saveProduct(product);
    }
  } catch (error) {
    console.error('Erreur synchronisation favoris:', error);
    throw error;
  }
};

