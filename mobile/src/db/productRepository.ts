import db from './database';
import { Product } from '../types/Product';

// Sauvegarder un produit dans la base locale
export const saveProduct = (product: Product): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      db.runSync(
        `INSERT OR REPLACE INTO products 
        (id, name, brand_id, category_id, barcode, composition, additives, 
         nutrition_score, color_code, image_url, brand_name, category_name, 
         created_at, updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.id,
          product.name,
          product.brand_id,
          product.category_id,
          product.barcode || null,
          product.composition,
          product.additives || null,
          product.nutrition_score,
          product.color_code,
          product.image_url || null,
          product.brand?.name || null,
          product.category?.name || null,
          product.created_at,
          product.updated_at,
        ]
      );
      resolve();
    } catch (error) {
      console.error('Erreur sauvegarde produit:', error);
      reject(error);
    }
  });
};

// Sauvegarder plusieurs produits
export const saveProducts = async (products: Product[]): Promise<void> => {
  for (const product of products) {
    await saveProduct(product);
  }
};

// Récupérer tous les produits de la base locale
export const getLocalProducts = (): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    try {
      const rows = db.getAllSync<Product & { brand_name: string | null; category_name: string | null }>(
        'SELECT * FROM products ORDER BY name'
      );
      
      const products: Product[] = rows.map((item) => ({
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
      
      resolve(products);
    } catch (error) {
      console.error('Erreur récupération produits:', error);
      reject(error);
    }
  });
};

// Rechercher des produits localement
export const searchLocalProducts = (query: string): Promise<Product[]> => {
  return new Promise((resolve, reject) => {
    try {
      const rows = db.getAllSync<Product & { brand_name: string | null; category_name: string | null }>(
        `SELECT * FROM products 
         WHERE name LIKE ? OR barcode LIKE ? OR composition LIKE ?
         ORDER BY name`,
        [`%${query}%`, `%${query}%`, `%${query}%`]
      );
      
      const products: Product[] = rows.map((item) => ({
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
      
      resolve(products);
    } catch (error) {
      console.error('Erreur recherche produits:', error);
      reject(error);
    }
  });
};

// Récupérer un produit par ID
export const getLocalProductById = (id: number): Promise<Product | null> => {
  return new Promise((resolve, reject) => {
    try {
      const rows = db.getAllSync<Product & { brand_name: string | null; category_name: string | null }>(
        'SELECT * FROM products WHERE id = ?',
        [id]
      );
      
      if (rows.length > 0) {
        const item = rows[0];
        resolve({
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
        });
      } else {
        resolve(null);
      }
    } catch (error) {
      console.error('Erreur récupération produit:', error);
      reject(error);
    }
  });
};

// Ajouter un scan à l'historique
export const addScanHistory = (productId: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      db.runSync(
        'INSERT INTO scan_histories (product_id, scanned_at) VALUES (?, ?)',
        [productId, new Date().toISOString()]
      );
      resolve();
    } catch (error) {
      console.error('Erreur ajout scan:', error);
      reject(error);
    }
  });
};

// Récupérer l'historique des scans avec les produits
export const getScanHistory = async (limit: number = 20): Promise<Array<{ product: Product; scanned_at: string }>> => {
  try {
    const rows = db.getAllSync<{ product_id: number; scanned_at: string }>(
      `SELECT product_id, scanned_at FROM scan_histories 
       ORDER BY scanned_at DESC LIMIT ?`,
      [limit]
    );
    
    const historyPromises = rows.map(async (item) => {
      const product = await getLocalProductById(item.product_id);
      if (product) {
        return {
          product,
          scanned_at: item.scanned_at,
        };
      }
      return null;
    });
    
    const history = await Promise.all(historyPromises);
    return history.filter((item): item is { product: Product; scanned_at: string } => item !== null);
  } catch (error) {
    console.error('Erreur récupération historique:', error);
    throw error;
  }
};

// Vider la table products (pour resynchroniser)
export const clearProducts = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      db.runSync('DELETE FROM products');
      resolve();
    } catch (error) {
      console.error('Erreur suppression produits:', error);
      reject(error);
    }
  });
};
