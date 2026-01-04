import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types/Product';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const getScoreColor = (score: string): string => {
  switch (score) {
    case 'A':
      return '#4CAF50'; // Vert
    case 'B':
      return '#8BC34A'; // Vert clair
    case 'C':
      return '#FFC107'; // Orange
    case 'D':
      return '#FF9800'; // Orange foncé
    case 'E':
      return '#F44336'; // Rouge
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

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPress, isFavorite = false, onToggleFavorite }) => {
  const scoreColor = getScoreColor(product.nutrition_score);
  const colorCodeColor = getColorCodeColor(product.color_code);

  const handleFavoritePress = (e: any) => {
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite();
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Header avec nom et score */}
      <View style={styles.header}>
        <View style={styles.nameContainer}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          {product.brand && (
            <View style={styles.brandContainer}>
              <Ionicons name="business" size={16} color="#6B7280" />
              <Text style={styles.brand}>{product.brand.name}</Text>
            </View>
          )}
        </View>
        <View style={styles.headerRight}>
          {onToggleFavorite && (
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={handleFavoritePress}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavorite ? '#EF4444' : '#9CA3AF'}
              />
            </TouchableOpacity>
          )}
          <View
            style={[
              styles.scoreBadge,
              { backgroundColor: scoreColor },
            ]}
          >
            <Text style={styles.scoreText}>{product.nutrition_score}</Text>
          </View>
        </View>
      </View>

      {/* Informations produit */}
      <View style={styles.infoRow}>
        {product.category && (
          <View style={styles.infoBadge}>
            <Ionicons name="pricetag" size={14} color="#6366F1" />
            <Text style={styles.infoText}>{product.category.name}</Text>
          </View>
        )}
        {product.barcode && (
          <View style={styles.barcodeBadge}>
            <Ionicons name="barcode" size={14} color="#8B5CF6" />
            <Text style={styles.barcodeText} numberOfLines={1}>
              {product.barcode.substring(0, 8)}...
            </Text>
          </View>
        )}
      </View>

      {/* Composition avec indicateur de couleur */}
      <View style={styles.compositionSection}>
        <View style={styles.compositionHeader}>
          <View
            style={[
              styles.colorIndicator,
              { backgroundColor: colorCodeColor },
            ]}
          />
          <Text style={styles.compositionLabel}>Composition</Text>
        </View>
        <Text style={styles.composition} numberOfLines={2}>
          {product.composition}
        </Text>
      </View>

      {/* Footer avec flèche */}
      <View style={styles.footer}>
        <Text style={styles.viewDetails}>Voir les détails</Text>
        <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  nameContainer: {
    flex: 1,
    marginRight: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  brand: {
    fontSize: 15,
    color: '#6B7280',
    marginLeft: 6,
    fontWeight: '600',
  },
  scoreBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 1,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  infoText: {
    fontSize: 13,
    color: '#6366F1',
    marginLeft: 6,
    fontWeight: '600',
  },
  barcodeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#EDE9FE',
  },
  barcodeText: {
    fontSize: 12,
    color: '#8B5CF6',
    marginLeft: 6,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  compositionSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  compositionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  compositionLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  composition: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  viewDetails: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '600',
  },
});



