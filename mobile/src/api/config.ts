import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// URL de base de l'API Laravel
// Pour Android émulateur: utiliser 10.0.2.2 au lieu de localhost
// Pour iOS simulateur: utiliser localhost ou 127.0.0.1
// Pour appareil physique: utiliser l'IP de ton ordinateur (ex: 192.168.1.100)
const getApiBaseUrl = () => {
  if (__DEV__) {
    // En développement
    // NOTE: Si le backend tourne sur un autre port (ex: 8002), changez le port ici
    const API_PORT = 8000; // Port du backend Laravel (8000, 8001, 8002, etc.)
    
    if (Platform.OS === 'android') {
      // Détecter si on est sur un émulateur ou un appareil physique
      // Si c'est un émulateur, utiliser 10.0.2.2, sinon utiliser l'IP de l'ordinateur
      return `http://10.0.2.2:${API_PORT}/api`; // Android émulateur
    } else {
      // Pour iOS, on utilise l'IP de l'ordinateur pour les appareils physiques
      // et localhost pour le simulateur
      // Remplacez par votre IP si vous testez sur un iPhone physique
      return `http://172.20.10.3:${API_PORT}/api`; // IP de votre ordinateur pour téléphone physique
      // return `http://localhost:${API_PORT}/api`; // Décommentez pour iOS simulateur ou web
    }
  }
  // En production, utiliser l'URL de ton serveur
  return 'https://ton-serveur.com/api';
};

export const API_BASE_URL = getApiBaseUrl();

// Afficher l'URL de l'API au démarrage (pour debug)
if (__DEV__) {
  console.log('🔗 API Base URL:', API_BASE_URL);
}

// Créer une instance axios avec configuration de base
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 secondes de timeout
});

// Intercepteur pour ajouter le token d'authentification
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      if (__DEV__) {
        console.log(' Token d\'authentification ajouté à la requête');
      }
    } else {
      if (__DEV__) {
        console.warn('Aucun token d\'authentification trouvé');
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default apiClient;

