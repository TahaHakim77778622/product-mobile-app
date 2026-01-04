import apiClient from './config';
import { Product } from '../types/Product';

export const favoriteService = {
  // Récupérer tous les favoris
  async getFavorites(): Promise<{ data: Product[]; count: number }> {
    const response = await apiClient.get('/favorites');
    return response.data;
  },

  // Ajouter un produit aux favoris
  async addFavorite(productId: number): Promise<{ message: string; data: Product }> {
    const response = await apiClient.post('/favorites', { product_id: productId });
    return response.data;
  },

  // Retirer un produit des favoris
  async removeFavorite(productId: number): Promise<{ message: string }> {
    const response = await apiClient.delete(`/favorites/${productId}`);
    return response.data;
  },

  // Vérifier si un produit est en favoris
  async checkFavorite(productId: number): Promise<{ is_favorite: boolean }> {
    const response = await apiClient.get(`/favorites/check/${productId}`);
    return response.data;
  },

  // Toggle favori (ajouter si absent, retirer si présent)
  async toggleFavorite(productId: number): Promise<{ message: string; is_favorite: boolean; data?: Product }> {
    const response = await apiClient.post('/favorites/toggle', { product_id: productId });
    return response.data;
  },
};





