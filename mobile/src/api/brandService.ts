import apiClient from './config';
import { Brand } from '../types/Product';

export const brandService = {
  // Récupérer toutes les marques
  async getBrands(): Promise<{ data: Brand[] }> {
    const response = await apiClient.get('/brands');
    return response.data;
  },

  // Récupérer une marque par ID
  async getBrandById(id: number): Promise<{ data: Brand }> {
    const response = await apiClient.get(`/brands/${id}`);
    return response.data;
  },
};







