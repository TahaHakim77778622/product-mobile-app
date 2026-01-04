import apiClient from './config';
import { Category } from '../types/Product';

export const categoryService = {
  // Récupérer toutes les catégories
  async getCategories(): Promise<{ data: Category[] }> {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  // Récupérer une catégorie par ID
  async getCategoryById(id: number): Promise<{ data: Category }> {
    const response = await apiClient.get(`/categories/${id}`);
    return response.data;
  },
};







