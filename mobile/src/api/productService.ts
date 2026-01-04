import apiClient from './config';
import { Product, ApiResponse } from '../types/Product';

export const productService = {
  // Récupérer tous les produits avec filtres optionnels
  async getProducts(params?: {
    category_id?: number;
    brand_id?: number;
    barcode?: string;
    query?: string;
    page?: number;
  }): Promise<ApiResponse<Product[]>> {
    const response = await apiClient.get('/products', { params });
    return response.data;
  },

  // Rechercher des produits
  async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
    const response = await apiClient.get('/products/search', {
      params: { query },
    });
    return response.data;
  },

  // Récupérer un produit par ID
  async getProductById(id: number): Promise<{ data: Product }> {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  // Récupérer un produit par code-barres
  async getProductByBarcode(barcode: string): Promise<ApiResponse<Product[]>> {
    const response = await apiClient.get('/products', {
      params: { barcode },
    });
    return response.data;
  },

  // Créer un produit (admin)
  async createProduct(product: Partial<Product>): Promise<{ data: Product; message: string }> {
    console.log('📤 Envoi de la requête POST /products', product);
    try {
      const response = await apiClient.post('/products', product);
      console.log('✅ Produit créé avec succès:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Erreur lors de la création du produit:', error);
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      throw error;
    }
  },

  // Mettre à jour un produit (admin)
  async updateProduct(id: number, product: Partial<Product>): Promise<{ data: Product; message: string }> {
    const response = await apiClient.put(`/products/${id}`, product);
    return response.data;
  },

  // Supprimer un produit (admin)
  async deleteProduct(id: number): Promise<{ message: string }> {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  },
};







