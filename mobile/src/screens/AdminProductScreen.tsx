import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product, Brand, Category } from '../types/Product';
import { productService } from '../api/productService';
import { brandService } from '../api/brandService';
import { categoryService } from '../api/categoryService';
import { authService } from '../api/authService';

export const AdminProductScreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    brand_id: '',
    category_id: '',
    barcode: '',
    composition: '',
    additives: '',
    nutrition_score: 'B' as 'A' | 'B' | 'C' | 'D' | 'E',
    color_code: 'orange' as 'green' | 'orange' | 'red',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productsRes, brandsRes, categoriesRes] = await Promise.all([
        productService.getProducts(),
        brandService.getBrands(),
        categoryService.getCategories(),
      ]);

      setProducts(productsRes.data);
      setBrands(brandsRes.data);
      setCategories(categoriesRes.data);
    } catch (error: any) {
      Alert.alert('Erreur', 'Impossible de charger les données');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        brand_id: product.brand_id.toString(),
        category_id: product.category_id.toString(),
        barcode: product.barcode || '',
        composition: product.composition,
        additives: product.additives || '',
        nutrition_score: product.nutrition_score,
        color_code: product.color_code,
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        brand_id: '',
        category_id: '',
        barcode: '',
        composition: '',
        additives: '',
        nutrition_score: 'B',
        color_code: 'orange',
      });
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingProduct(null);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.brand_id || !formData.category_id || !formData.composition) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    setSaving(true);
    try {
      const productData = {
        name: formData.name,
        brand_id: parseInt(formData.brand_id),
        category_id: parseInt(formData.category_id),
        barcode: formData.barcode || null,
        composition: formData.composition,
        additives: formData.additives || null,
        nutrition_score: formData.nutrition_score,
        color_code: formData.color_code,
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, productData);
        Alert.alert('Succès', 'Produit modifié avec succès');
      } else {
        await productService.createProduct(productData);
        Alert.alert('Succès', 'Produit créé avec succès');
      }

      closeModal();
      loadData();
    } catch (error: any) {
      console.error('Erreur sauvegarde produit:', error);
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || error.message 
        || 'Erreur lors de la sauvegarde';
      Alert.alert('Erreur', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Supprimer le produit',
      `Êtes-vous sûr de vouloir supprimer "${product.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await productService.deleteProduct(product.id);
              Alert.alert('Succès', 'Produit supprimé avec succès');
              loadData();
            } catch (error: any) {
              Alert.alert('Erreur', 'Impossible de supprimer le produit');
            }
          },
        },
      ]
    );
  };

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'A': return '#10B981';
      case 'B': return '#3B82F6';
      case 'C': return '#F59E0B';
      case 'D': return '#EF4444';
      case 'E': return '#DC2626';
      default: return '#6B7280';
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gestion des Produits</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => openModal()}>
          <Ionicons name="add" size={24} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Ajouter</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {products.map((product) => {
          const brand = brands.find((b) => b.id === product.brand_id);
          const category = categories.find((c) => c.id === product.category_id);

          return (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productHeader}>
                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <View style={styles.productMeta}>
                    <Text style={styles.productBrand}>{brand?.name}</Text>
                    <Text style={styles.productCategory}> • {category?.name}</Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.scoreBadge,
                    { backgroundColor: getScoreColor(product.nutrition_score) },
                  ]}
                >
                  <Text style={styles.scoreText}>{product.nutrition_score}</Text>
                </View>
              </View>

              <View style={styles.productActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => openModal(product)}
                >
                  <Ionicons name="pencil" size={18} color="#6366F1" />
                  <Text style={styles.actionButtonText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDelete(product)}
                >
                  <Ionicons name="trash" size={18} color="#EF4444" />
                  <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Modal pour créer/modifier */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.form}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Nom du produit *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="Ex: Danone Yaourt Nature"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Marque *</Text>
                <ScrollView style={styles.pickerContainer}>
                  {brands.map((brand) => (
                    <TouchableOpacity
                      key={brand.id}
                      style={[
                        styles.pickerOption,
                        formData.brand_id === brand.id.toString() && styles.pickerOptionSelected,
                      ]}
                      onPress={() => setFormData({ ...formData, brand_id: brand.id.toString() })}
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          formData.brand_id === brand.id.toString() && styles.pickerOptionTextSelected,
                        ]}
                      >
                        {brand.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Catégorie *</Text>
                <ScrollView style={styles.pickerContainer}>
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.pickerOption,
                        formData.category_id === category.id.toString() && styles.pickerOptionSelected,
                      ]}
                      onPress={() =>
                        setFormData({ ...formData, category_id: category.id.toString() })
                      }
                    >
                      <Text
                        style={[
                          styles.pickerOptionText,
                          formData.category_id === category.id.toString() &&
                            styles.pickerOptionTextSelected,
                        ]}
                      >
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Code-barres</Text>
                <TextInput
                  style={styles.input}
                  value={formData.barcode}
                  onChangeText={(text) => setFormData({ ...formData, barcode: text })}
                  placeholder="Ex: 6112697000012"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Composition *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.composition}
                  onChangeText={(text) => setFormData({ ...formData, composition: text })}
                  placeholder="Ingrédients du produit"
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Additifs</Text>
                <TextInput
                  style={styles.input}
                  value={formData.additives}
                  onChangeText={(text) => setFormData({ ...formData, additives: text })}
                  placeholder="Ex: E202, E300"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Score nutritionnel</Text>
                <View style={styles.scorePicker}>
                  {['A', 'B', 'C', 'D', 'E'].map((score) => (
                    <TouchableOpacity
                      key={score}
                      style={[
                        styles.scoreOption,
                        { backgroundColor: getScoreColor(score) },
                        formData.nutrition_score === score && styles.scoreOptionSelected,
                      ]}
                      onPress={() =>
                        setFormData({ ...formData, nutrition_score: score as any })
                      }
                    >
                      <Text style={styles.scoreOptionText}>{score}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingProduct ? 'Modifier' : 'Créer'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  list: {
    flex: 1,
    padding: 16,
  },
  productCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productBrand: {
    fontSize: 14,
    color: '#6366F1',
    fontWeight: '500',
  },
  productCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  scoreBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  productActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  editButton: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF',
  },
  deleteButton: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  actionButtonText: {
    color: '#6366F1',
    fontWeight: '600',
    fontSize: 14,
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
    maxHeight: '90%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  form: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    maxHeight: 150,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pickerOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  pickerOptionSelected: {
    backgroundColor: '#EEF2FF',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#374151',
  },
  pickerOptionTextSelected: {
    color: '#6366F1',
    fontWeight: '600',
  },
  scorePicker: {
    flexDirection: 'row',
    gap: 12,
  },
  scoreOption: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.6,
  },
  scoreOptionSelected: {
    opacity: 1,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  scoreOptionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 20,
  },
  saveButton: {
    backgroundColor: '#6366F1',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});



