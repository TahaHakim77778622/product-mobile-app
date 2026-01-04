import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../api/productService';
import { getLocalProductById, addScanHistory } from '../db/productRepository';
import { Product } from '../types/Product';

interface ProductDetailsScreenProps {
  route: {
    params: {
      productId: number;
    };
  };
}

const getScoreColor = (score: string): string => {
  switch (score) {
    case 'A':
      return '#4CAF50';
    case 'B':
      return '#8BC34A';
    case 'C':
      return '#FFC107';
    case 'D':
      return '#FF9800';
    case 'E':
      return '#F44336';
    default:
      return '#9E9E9E';
  }
};

const getColorCodeColor = (colorCode: string): string => {
  switch (colorCode) {
    case 'green':
      return '#4CAF50';
    case 'orange':
      return '#FF9800';
    case 'red':
      return '#F44336';
    default:
      return '#9E9E9E';
  }
};

export const ProductDetailsScreen: React.FC<ProductDetailsScreenProps> = ({
  route,
}) => {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      // Essayer d'abord l'API
      const response = await productService.getProductById(productId);
      setProduct(response.data);
      // Enregistrer le scan dans l'historique
      await addScanHistory(productId);
    } catch (error: any) {
      console.error('Erreur chargement produit:', error);
      // En cas d'erreur, essayer la base locale
      try {
        const localProduct = await getLocalProductById(productId);
        if (localProduct) {
          setProduct(localProduct);
          await addScanHistory(productId);
        } else {
          Alert.alert('Erreur', 'Produit non trouvé');
        }
      } catch (localError) {
        Alert.alert('Erreur', 'Impossible de charger le produit');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Produit non trouvé</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header avec score */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.name}>{product.name}</Text>
            <View
              style={[
                styles.scoreBadge,
                { backgroundColor: getScoreColor(product.nutrition_score) },
              ]}
            >
              <Text style={styles.scoreText}>{product.nutrition_score}</Text>
            </View>
          </View>
          <View
            style={[
              styles.colorBar,
              { backgroundColor: getColorCodeColor(product.color_code) },
            ]}
          />
        </View>

        {/* Informations principales */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle" size={26} color="#6366F1" />
            <Text style={styles.sectionTitle}>Informations Produit</Text>
          </View>
          
          {product.brand && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="business" size={20} color="#2196F3" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Marque</Text>
                <Text style={styles.infoValue}>{product.brand.name}</Text>
              </View>
            </View>
          )}
          
          {product.category && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="pricetag" size={20} color="#4CAF50" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Catégorie</Text>
                <Text style={styles.infoValue}>{product.category.name}</Text>
              </View>
            </View>
          )}
          
          {product.barcode && (
            <View style={styles.infoCard}>
              <View style={styles.infoIconContainer}>
                <Ionicons name="barcode" size={20} color="#FF9800" />
              </View>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Code-barres</Text>
                <Text style={[styles.infoValue, styles.barcodeText]}>{product.barcode}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Composition */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="flask" size={26} color="#8B5CF6" />
            <Text style={styles.sectionTitle}>Composition</Text>
          </View>
          <View style={styles.compositionCard}>
            <Text style={styles.composition}>{product.composition}</Text>
          </View>
        </View>

        {/* Additifs */}
        {product.additives && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="warning" size={26} color="#EF4444" />
              <Text style={styles.sectionTitle}>Additifs Alimentaires</Text>
            </View>
            <View style={styles.additivesCard}>
              <Text style={styles.additives}>{product.additives}</Text>
            </View>
          </View>
        )}

        {/* Score nutritionnel détaillé */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="nutrition" size={26} color="#10B981" />
            <Text style={styles.sectionTitle}>Score Nutritionnel</Text>
          </View>
          <View style={styles.scoreCard}>
            <View style={styles.scoreInfo}>
              <View
                style={[
                  styles.colorIndicator,
                  { backgroundColor: getColorCodeColor(product.color_code) },
                ]}
              />
              <Text style={styles.scoreLabel}>Note: {product.nutrition_score}</Text>
            </View>
            <Text style={styles.scoreDescription}>
              {product.nutrition_score === 'A' && 'Excellent choix nutritionnel'}
              {product.nutrition_score === 'B' && 'Bon choix nutritionnel'}
              {product.nutrition_score === 'C' && 'Choix acceptable'}
              {product.nutrition_score === 'D' && 'À consommer avec modération'}
              {product.nutrition_score === 'E' && 'À éviter'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  errorText: {
    fontSize: 18,
    color: '#999',
    fontWeight: '500',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 0,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 16,
    lineHeight: 32,
  },
  scoreBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  colorBar: {
    height: 4,
    width: '100%',
  },
  section: {
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 12,
    letterSpacing: -0.3,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: '#F3F4F6',
  },
  infoIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  infoContent: {
    flex: 1,
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 17,
    color: '#111827',
    fontWeight: '700',
  },
  barcodeText: {
    fontFamily: 'monospace',
    fontSize: 14,
  },
  compositionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: '#F3F4F6',
  },
  composition: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 26,
    fontWeight: '500',
  },
  additivesCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  additives: {
    fontSize: 15,
    color: '#E65100',
    lineHeight: 24,
    fontWeight: '500',
  },
  scoreCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  scoreInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  colorIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreLabel: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  scoreDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    fontStyle: 'italic',
  },
});



