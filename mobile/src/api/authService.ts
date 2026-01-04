import apiClient from './config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthResponse, User } from '../types/Product';

export const authService = {
  // Connexion
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post('/login', { email, password });
    const data = response.data;
    
    // Stocker le token et l'utilisateur
    await AsyncStorage.setItem('auth_token', data.token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    
    return data;
  },

  // Inscription
  async register(
    name: string,
    email: string,
    password: string,
    password_confirmation: string,
    role?: 'admin' | 'user'
  ): Promise<AuthResponse> {
    const response = await apiClient.post('/register', {
      name,
      email,
      password,
      password_confirmation,
      role,
    });
    const data = response.data;
    
    // Stocker le token et l'utilisateur
    await AsyncStorage.setItem('auth_token', data.token);
    await AsyncStorage.setItem('user', JSON.stringify(data.user));
    
    return data;
  },

  // Déconnexion
  async logout(): Promise<void> {
    try {
      await apiClient.post('/logout');
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      // Supprimer le token et l'utilisateur même en cas d'erreur
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user');
    }
  },

  // Récupérer l'utilisateur connecté
  async getCurrentUser(): Promise<{ user: User }> {
    const response = await apiClient.get('/me');
    return response.data;
  },

  // Vérifier si l'utilisateur est connecté
  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem('auth_token');
    return !!token;
  },

  // Récupérer l'utilisateur stocké localement
  async getStoredUser(): Promise<User | null> {
    const userJson = await AsyncStorage.getItem('user');
    if (userJson) {
      return JSON.parse(userJson);
    }
    return null;
  },
};







