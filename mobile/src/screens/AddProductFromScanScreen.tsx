import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../api/productService';
import { brandService } from '../api/brandService';
import { categoryService } from '../api/categoryService';
import { openFoodFactsService } from '../api/openFoodFactsService';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Brand, Category } from '../types/Product';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface AddProductFromScanScreenProps {
  route: {
    params: {
      barcode: string;
    };
  };
}

export const AddProductFromScanScreen: React.FC<AddProductFromScanScreenProps> = ({ route }) => {
  const { barcode } = route.params;
  const navigation = useNavigation<NavigationProp>();
  
  const [name, setName] = useState('');
  const [composition, setComposition] = useState('');
  const [additives, setAdditives] = useState('');
  const [nutritionScore, setNutritionScore] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('C');
  const [colorCode, setColorCode] = useState<'green' | 'orange' | 'red'>('orange');
  const [brandId, setBrandId] = useState<number | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showBrandPicker, setShowBrandPicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const detectBrandFromName = (productName: string, availableBrands: Brand[]): Brand | null => {
    if (!productName || availableBrands.length === 0) return null;
    
    const nameLower = productName.toLowerCase();
    // Chercher toutes les marques dans le nom du produit
    for (const brand of availableBrands) {
      const brandNameLower = brand.name.toLowerCase();
      // Vérifier si le nom de la marque est présent dans le nom du produit
      if (nameLower.includes(brandNameLower)) {
        return brand;
      }
    }
    return null;
  };

  useEffect(() => {
    const initialize = async () => {
      const brandsData = await loadBrandsAndCategories();
      if (brandsData) {
        await tryLoadProductFromOpenFoodFacts(brandsData);
      }
    };
    initialize();
  }, []);

  const tryLoadProductFromOpenFoodFacts = async (availableBrands: Brand[]) => {
    try {
      console.log('🔍 Tentative de récupération depuis Open Food Facts...');
      const offProduct = await openFoodFactsService.getProductByBarcode(barcode);
      
      if (offProduct && offProduct.product) {
        const product = offProduct.product;
        
        // Pré-remplir le nom
        const productName = product.product_name_fr || product.product_name || '';
        if (productName) {
          setName(productName);
          
          // Essayer de détecter la marque depuis le nom
          if (availableBrands.length > 0) {
            const detectedBrand = detectBrandFromName(productName, availableBrands);
            if (detectedBrand) {
              setBrandId(detectedBrand.id);
              console.log(`✅ Marque détectée depuis Open Food Facts: "${detectedBrand.name}"`);
            }
          }
        }
        
        // Pré-remplir la composition
        const compositionText = product.ingredients_text_fr || product.ingredients_text || '';
        if (compositionText) {
          setComposition(compositionText);
        }
        
        // Pré-remplir les additifs
        const additivesText = openFoodFactsService.formatAdditives(product.additives_tags);
        if (additivesText) {
          setAdditives(additivesText);
        }
        
        // Pré-remplir le score nutritionnel
        const score = openFoodFactsService.convertNutriScore(product.nutriscore_grade);
        setNutritionScore(score);
        setColorCode(openFoodFactsService.convertColorCode(product.nutriscore_grade));
        
        console.log('✅ Données Open Food Facts chargées');
      }
    } catch (error) {
      console.log('⚠️ Open Food Facts non disponible ou produit non trouvé');
    }
  };

  const loadBrandsAndCategories = async (): Promise<Brand[] | null> => {
    try {
      const [brandsResponse, categoriesResponse] = await Promise.all([
        brandService.getBrands(),
        categoryService.getCategories(),
      ]);
      setBrands(brandsResponse.data);
      setCategories(categoriesResponse.data);
      
      // Sélectionner la première catégorie
      if (categoriesResponse.data.length > 0) {
        setCategoryId(categoriesResponse.data[0].id);
      }
      
      // Ne pas sélectionner automatiquement la première marque
      // On attendra que l'utilisateur tape le nom ou que Open Food Facts charge les données
      console.log('ℹ️ Marques chargées, détection automatique en cours...');
      
      return brandsResponse.data;
    } catch (error) {
      console.error('Erreur chargement données:', error);
      Alert.alert('Erreur', 'Impossible de charger les marques et catégories');
      return null;
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom du produit est obligatoire');
      return;
    }
    if (!composition.trim()) {
      Alert.alert('Erreur', 'La composition est obligatoire');
      return;
    }
    if (!brandId || !categoryId) {
      Alert.alert('Erreur', 'Veuillez sélectionner une marque et une catégorie');
      return;
    }

    setLoading(true);
    try {
      const response = await productService.createProduct({
        name: name.trim(),
        brand_id: brandId,
        category_id: categoryId,
        barcode: barcode,
        composition: composition.trim(),
        additives: additives.trim() || null,
        nutrition_score: nutritionScore,
        color_code: colorCode,
      });

      Alert.alert(
        'Succès',
        'Produit ajouté avec succès !',
        [
          {
            text: 'Voir le produit',
            onPress: () => {
              navigation.navigate('ProductDetails', { productId: response.data.id });
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Erreur ajout produit:', error);
      Alert.alert(
        'Erreur',
        error.response?.data?.message || 'Impossible d\'ajouter le produit'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#2196F3" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ajouter un Produit</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Code-barres scanné */}
        <View style={styles.barcodeCard}>
          <Ionicons name="barcode" size={24} color="#2196F3" />
          <Text style={styles.barcodeText}>Code-barres: {barcode}</Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>
          {/* Nom du produit */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Nom du produit <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={(text) => {
                setName(text);
                // Détecter automatiquement la marque quand l'utilisateur tape le nom
                if (text.trim() && brands.length > 0) {
                  const detectedBrand = detectBrandFromName(text, brands);
                  if (detectedBrand) {
                    setBrandId(detectedBrand.id);
                    console.log(`✅ Marque détectée: "${detectedBrand.name}"`);
                  }
                }
              }}
              placeholder="Ex: Sidi Ali Eau Minérale 33cl"
              placeholderTextColor="#999"
            />
          </View>

          {/* Marque */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Marque <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowBrandPicker(true)}
            >
              <Text style={[styles.pickerButtonText, !brandId && styles.pickerButtonTextPlaceholder]}>
                {brandId ? brands.find(b => b.id === brandId)?.name : 'Sélectionner une marque'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#6B7280" />
            </TouchableOpacity>
            <Modal
              visible={showBrandPicker}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowBrandPicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Sélectionner une marque</Text>
                    <TouchableOpacity onPress={() => setShowBrandPicker(false)}>
                      <Ionicons name="close" size={24} color="#111827" />
                    </TouchableOpacity>
                  </View>
                  <ScrollView>
                    {brands.map((brand) => (
                      <TouchableOpacity
                        key={brand.id}
                        style={[
                          styles.modalItem,
                          brandId === brand.id && styles.modalItemSelected,
                        ]}
                        onPress={() => {
                          setBrandId(brand.id);
                          setShowBrandPicker(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.modalItemText,
                            brandId === brand.id && styles.modalItemTextSelected,
                          ]}
                        >
                          {brand.name}
                        </Text>
                        {brandId === brand.id && (
                          <Ionicons name="checkmark" size={20} color="#2196F3" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </Modal>
          </View>

          {/* Catégorie */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Catégorie <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowCategoryPicker(true)}
            >
              <Text style={[styles.pickerButtonText, !categoryId && styles.pickerButtonTextPlaceholder]}>
                {categoryId ? categories.find(c => c.id === categoryId)?.name : 'Sélectionner une catégorie'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#6B7280" />
            </TouchableOpacity>
            <Modal
              visible={showCategoryPicker}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowCategoryPicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Sélectionner une catégorie</Text>
                    <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                      <Ionicons name="close" size={24} color="#111827" />
                    </TouchableOpacity>
                  </View>
                  <ScrollView>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        style={[
                          styles.modalItem,
                          categoryId === category.id && styles.modalItemSelected,
                        ]}
                        onPress={() => {
                          setCategoryId(category.id);
                          setShowCategoryPicker(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.modalItemText,
                            categoryId === category.id && styles.modalItemTextSelected,
                          ]}
                        >
                          {category.name}
                        </Text>
                        {categoryId === category.id && (
                          <Ionicons name="checkmark" size={20} color="#2196F3" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </Modal>
          </View>

          {/* Composition */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Composition <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={composition}
              onChangeText={setComposition}
              placeholder="Ex: Lait entier pasteurisé, ferments lactiques"
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Additifs */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Additifs alimentaires</Text>
            <TextInput
              style={styles.input}
              value={additives}
              onChangeText={setAdditives}
              placeholder="Ex: E300, E322 (optionnel)"
              placeholderTextColor="#999"
            />
          </View>

          {/* Score nutritionnel */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Score nutritionnel <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.scoreContainer}>
              {(['A', 'B', 'C', 'D', 'E'] as const).map((score) => {
                const colors = {
                  A: '#4CAF50',
                  B: '#8BC34A',
                  C: '#FFC107',
                  D: '#FF9800',
                  E: '#F44336',
                };
                return (
                  <TouchableOpacity
                    key={score}
                    style={[
                      styles.scoreButton,
                      nutritionScore === score && {
                        backgroundColor: colors[score],
                        borderColor: colors[score],
                      },
                    ]}
                    onPress={() => setNutritionScore(score)}
                  >
                    <Text
                      style={[
                        styles.scoreButtonText,
                        nutritionScore === score && styles.scoreButtonTextActive,
                      ]}
                    >
                      {score}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Code couleur */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Code couleur <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.colorContainer}>
              {(['green', 'orange', 'red'] as const).map((color) => {
                const colorMap = {
                  green: '#4CAF50',
                  orange: '#FF9800',
                  red: '#F44336',
                };
                return (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorButton,
                      colorCode === color && {
                        backgroundColor: colorMap[color],
                        borderColor: colorMap[color],
                      },
                    ]}
                    onPress={() => setColorCode(color)}
                  >
                    <View
                      style={[
                        styles.colorIndicator,
                        { backgroundColor: colorMap[color] },
                      ]}
                    />
                    <Text
                      style={[
                        styles.colorButtonText,
                        colorCode === color && styles.colorButtonTextActive,
                      ]}
                    >
                      {color === 'green' ? 'Vert' : color === 'orange' ? 'Orange' : 'Rouge'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Bouton de soumission */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Ajouter le Produit</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  placeholder: {
    width: 40,
  },
  barcodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  barcodeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginLeft: 12,
    fontFamily: 'monospace',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  pickerButtonTextPlaceholder: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalItemSelected: {
    backgroundColor: '#E3F2FD',
  },
  modalItemText: {
    fontSize: 16,
    color: '#111827',
    flex: 1,
  },
  modalItemTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  scoreContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  scoreButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreButtonText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6B7280',
  },
  scoreButtonTextActive: {
    color: '#FFFFFF',
  },
  colorContainer: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 8,
  },
  colorButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  colorButtonTextActive: {
    color: '#FFFFFF',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

