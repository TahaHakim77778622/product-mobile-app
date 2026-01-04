import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ProductCard } from '../components/ProductCard';
import { SearchBar } from '../components/SearchBar';
import { productService } from '../api/productService';
import { favoriteService } from '../api/favoriteService';
import { saveProducts, getLocalProducts, searchLocalProducts } from '../db/productRepository';
import { isLocalFavorite, addLocalFavorite, removeLocalFavorite } from '../db/favoriteRepository';
import { Product, User } from '../types/Product';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { authService } from '../api/authService';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProductListScreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    loadUser();
    loadFavoriteIds();
  }, []);

  const loadUser = async () => {
    const currentUser = await authService.getStoredUser();
    setUser(currentUser);
  };

  const loadFavoriteIds = async () => {
    try {
      const response = await favoriteService.getFavorites();
      const ids = new Set(response.data.map((p) => p.id));
      setFavoriteIds(ids);
      // Synchroniser avec SQLite local
      for (const product of response.data) {
        await addLocalFavorite(product.id).catch(console.error);
      }
    } catch (error) {
      // En cas d'erreur, charger depuis SQLite local
      try {
        const localFavorites = await import('../db/favoriteRepository').then((m) => m.getLocalFavorites());
        setFavoriteIds(new Set(localFavorites));
      } catch (localError) {
        console.error('Erreur chargement favoris:', localError);
      }
    }
  };

  // Charger les produits depuis l'API ou la base locale
  const loadProducts = async (useLocal = false) => {
    try {
      if (useLocal) {
        // Charger depuis la base locale
        const localProducts = await getLocalProducts();
        setProducts(localProducts);
      } else {
        // Charger depuis l'API
        const response = await productService.getProducts();
        setProducts(response.data);
        // Sauvegarder dans la base locale
        await saveProducts(response.data);
      }
    } catch (error: any) {
      console.error('Erreur chargement produits:', error);
      console.error('URL API:', error.config?.url || 'Non disponible');
      console.error('Base URL:', error.config?.baseURL || 'Non disponible');
      
      // En cas d'erreur réseau, donner plus d'infos
      if (error.message === 'Network Error' || error.code === 'ERR_NETWORK') {
        console.warn('⚠️ Erreur réseau - Vérifiez que le backend est démarré');
        console.warn('   Backend doit être accessible sur: http://10.0.2.2:8000/api');
      }
      
      // En cas d'erreur, essayer de charger depuis la base locale
      try {
        const localProducts = await getLocalProducts();
        setProducts(localProducts);
        Alert.alert(
          'Mode hors-ligne',
          'Les produits sont chargés depuis le cache local.\n\nVérifiez que le backend est démarré (php artisan serve)'
        );
      } catch (localError) {
        Alert.alert(
          'Erreur de connexion',
          'Impossible de charger les produits.\n\nVérifiez que le backend Laravel est démarré:\ncd backend && php artisan serve'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Recharger les produits quand l'écran est focus (après ajout/modification)
  useFocusEffect(
    React.useCallback(() => {
      loadProducts();
    }, [])
  );

  // Recherche
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadProducts();
      return;
    }

    setIsSearching(true);
    try {
      // Essayer d'abord l'API
      const response = await productService.searchProducts(searchQuery);
      setProducts(response.data);
      // Sauvegarder les résultats dans la base locale
      await saveProducts(response.data);
    } catch (error: any) {
      console.error('Erreur recherche API:', error);
      // En cas d'erreur, chercher dans la base locale
      try {
        const localProducts = await searchLocalProducts(searchQuery);
        setProducts(localProducts);
      } catch (localError) {
        Alert.alert('Erreur', 'Impossible d\'effectuer la recherche');
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  const handleToggleFavorite = async (product: Product) => {
    try {
      const response = await favoriteService.toggleFavorite(product.id);
      const newFavoriteIds = new Set(favoriteIds);
      
      if (response.is_favorite) {
        newFavoriteIds.add(product.id);
        await addLocalFavorite(product.id);
      } else {
        newFavoriteIds.delete(product.id);
        await removeLocalFavorite(product.id);
      }
      
      setFavoriteIds(newFavoriteIds);
    } catch (error: any) {
      console.error('Erreur toggle favori:', error);
      Alert.alert('Erreur', 'Impossible de modifier les favoris');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Chargement des produits...</Text>
      </View>
    );
  }

  const handleLogout = async () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnexion',
        style: 'destructive',
        onPress: async () => {
          await authService.logout();
          // La navigation sera gérée automatiquement par AppNavigator
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>ProductInfo</Text>
            <Text style={styles.headerSubtitle}>
              Scannez et découvrez vos produits
            </Text>
          </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.favoritesButton}
            onPress={() => navigation.navigate('Favorites')}
          >
            <Ionicons name="heart" size={20} color="#EF4444" />
          </TouchableOpacity>
          {user?.role === 'admin' && (
            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => navigation.navigate('AdminProducts')}
            >
              <Ionicons name="settings" size={20} color="#6366F1" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
        </View>
        
        {/* Bouton de scan principal style Yuka */}
        <TouchableOpacity
          style={styles.mainScanButton}
          onPress={() => navigation.navigate('BarcodeScanner')}
          activeOpacity={0.9}
        >
          <View style={styles.mainScanButtonContent}>
            <View style={styles.scanIconContainer}>
              <Ionicons name="scan" size={32} color="#FFFFFF" />
            </View>
            <View style={styles.scanTextContainer}>
              <Text style={styles.mainScanButtonTitle}>Scanner un produit</Text>
              <Text style={styles.mainScanButtonSubtitle}>
                Trouvez les informations nutritionnelles
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#FFFFFF" style={{ opacity: 0.8 }} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSearch={handleSearch}
        />
      </View>


      {isSearching && (
        <View style={styles.searchingContainer}>
          <ActivityIndicator size="small" color="#2196F3" />
          <Text style={styles.searchingText}>Recherche en cours...</Text>
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => handleProductPress(item)}
            isFavorite={favoriteIds.has(item.id)}
            onToggleFavorite={() => handleToggleFavorite(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh}
            colors={['#2196F3']}
            tintColor="#2196F3"
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>Aucun produit trouvé</Text>
            <Text style={styles.emptySubtext}>Essayez une autre recherche</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    marginBottom: 20,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 4,
  },
  mainScanButton: {
    marginHorizontal: 20,
    backgroundColor: '#2196F3',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  mainScanButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scanIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  scanTextContainer: {
    flex: 1,
  },
  mainScanButtonTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  mainScanButtonSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  favoritesButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  adminButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  searchContainer: {
    padding: 16,
    paddingTop: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
    fontSize: 16,
  },
  searchingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#E3F2FD',
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
  },
  searchingText: {
    color: '#2196F3',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  empty: {
    padding: 64,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#CCC',
    marginTop: 8,
  },
});

