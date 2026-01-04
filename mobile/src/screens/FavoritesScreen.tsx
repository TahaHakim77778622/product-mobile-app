import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ProductCard } from '../components/ProductCard';
import { favoriteService } from '../api/favoriteService';
import { getLocalFavoriteProducts, syncFavorites } from '../db/favoriteRepository';
import { Product } from '../types/Product';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const FavoritesScreen: React.FC = () => {
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async (useLocal = false) => {
    try {
      if (useLocal) {
        // Charger depuis la base locale
        const localFavorites = await getLocalFavoriteProducts();
        setFavorites(localFavorites);
      } else {
        // Charger depuis l'API
        const response = await favoriteService.getFavorites();
        setFavorites(response.data);
        // Synchroniser avec la base locale
        await syncFavorites(response.data);
      }
    } catch (error: any) {
      console.error('Erreur chargement favoris:', error);
      // En cas d'erreur réseau, essayer la base locale
      if (!useLocal) {
        try {
          const localFavorites = await getLocalFavoriteProducts();
          setFavorites(localFavorites);
        } catch (localError) {
          console.error('Erreur chargement favoris locaux:', localError);
        }
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadFavorites();
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetails', { productId: product.id });
  };

  const handleToggleFavorite = async (product: Product) => {
    try {
      await favoriteService.toggleFavorite(product.id);
      // Recharger les favoris
      await loadFavorites();
    } catch (error: any) {
      console.error('Erreur toggle favori:', error);
      Alert.alert('Erreur', 'Impossible de modifier les favoris');
    }
  };

  const isFavorite = (productId: number): boolean => {
    return favorites.some((fav) => fav.id === productId);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Chargement des favoris...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Mes Favoris</Text>
          <Text style={styles.headerSubtitle}>
            {favorites.length} produit{favorites.length > 1 ? 's' : ''} favori{favorites.length > 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => handleProductPress(item)}
            isFavorite={true}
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
            <Ionicons name="heart-outline" size={64} color="#CCC" />
            <Text style={styles.emptyText}>Aucun favori</Text>
            <Text style={styles.emptySubtext}>
              Ajoutez des produits à vos favoris pour les retrouver facilement
            </Text>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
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
    textAlign: 'center',
  },
});





