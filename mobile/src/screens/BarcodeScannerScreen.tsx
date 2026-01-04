import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { productService } from '../api/productService';
import { brandService } from '../api/brandService';
import { categoryService } from '../api/categoryService';
import { openFoodFactsService } from '../api/openFoodFactsService';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width, height } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const BarcodeScannerScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'back' | 'front'>('back');
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
    // Sur web, utiliser la caméra frontale par défaut (webcam)
    if (Platform.OS === 'web') {
      setCameraFacing('front');
    }
  }, []);

  const addProductAutomatically = async (barcode: string) => {
    try {
      // 1. Essayer de récupérer les informations depuis Open Food Facts
      console.log('🔍 Recherche du produit sur Open Food Facts...');
      let offProduct = null;
      try {
        offProduct = await openFoodFactsService.getProductByBarcode(barcode);
      } catch (error: any) {
        // Erreur silencieuse - on continue avec les valeurs par défaut
        console.log('⚠️ Open Food Facts non disponible, utilisation de valeurs par défaut');
      }

      // 2. Récupérer les marques et catégories disponibles
      const [brandsResponse, categoriesResponse] = await Promise.all([
        brandService.getBrands(),
        categoryService.getCategories(),
      ]);

      const brands = brandsResponse.data;
      const categories = categoriesResponse.data;

      if (brands.length === 0 || categories.length === 0) {
        Alert.alert(
          'Erreur',
          'Aucune marque ou catégorie disponible. Veuillez en créer une d\'abord.',
          [
            {
              text: 'OK',
              onPress: () => setScanned(false),
            },
          ]
        );
        return;
      }

      let productName: string;
      let brandId: number;
      let categoryId: number;
      let composition: string;
      let additives: string | null;
      let nutritionScore: 'A' | 'B' | 'C' | 'D' | 'E';
      let colorCode: 'green' | 'orange' | 'red';

      // Détecter la marque depuis le nom du produit (même si Open Food Facts n'est pas disponible)
      const detectBrandFromName = (name: string): Brand | null => {
        const nameLower = name.toLowerCase();
        // Chercher toutes les marques dans le nom du produit
        for (const brand of brands) {
          const brandNameLower = brand.name.toLowerCase();
          // Vérifier si le nom de la marque est présent dans le nom du produit
          if (nameLower.includes(brandNameLower) || brandNameLower.includes(nameLower.split(/\s+/)[0])) {
            return brand;
          }
        }
        return null;
      };

      if (offProduct && offProduct.product) {
        // Produit trouvé sur Open Food Facts - utiliser les vraies données
        console.log('✅ Produit trouvé sur Open Food Facts');
        const product = offProduct.product;

        // Nom du produit (priorité au nom français)
        productName = product.product_name_fr || product.product_name || `Produit ${barcode.substring(0, 8)}`;

        // Marque - chercher avec recherche flexible
        const brandName = product.brands?.split(',')[0]?.trim() || '';
        let foundBrand = null;
        
        if (brandName) {
          // Recherche exacte (insensible à la casse)
          foundBrand = brands.find(b => 
            b.name.toLowerCase() === brandName.toLowerCase()
          );
          
          // Si pas trouvé, recherche partielle (contient ou est contenu)
          if (!foundBrand) {
            foundBrand = brands.find(b => {
              const bName = b.name.toLowerCase();
              const searchName = brandName.toLowerCase();
              return bName.includes(searchName) || searchName.includes(bName);
            });
          }
          
          // Si toujours pas trouvé, recherche par mots-clés communs
          if (!foundBrand) {
            const brandWords = brandName.toLowerCase().split(/\s+/);
            foundBrand = brands.find(b => {
              const bWords = b.name.toLowerCase().split(/\s+/);
              return brandWords.some(word => bWords.some(bWord => bWord.includes(word) || word.includes(bWord)));
            });
          }
        }
        
        // Si la marque n'est pas trouvée depuis Open Food Facts, essayer de la détecter depuis le nom
        if (!foundBrand) {
          foundBrand = detectBrandFromName(productName);
          if (foundBrand) {
            console.log(`✅ Marque détectée depuis le nom: "${foundBrand.name}"`);
          }
        }
        
        if (!foundBrand) {
          // Si toujours pas trouvé, rediriger vers l'écran de saisie manuelle
          console.log(`⚠️ Marque "${brandName}" non trouvée, redirection vers saisie manuelle`);
          navigation.navigate('AddProductFromScan', { barcode });
          return;
        }
        
        brandId = foundBrand.id;
        console.log(`✅ Marque trouvée: "${foundBrand.name}" (recherche: "${brandName}")`);

        // Catégorie - chercher ou utiliser la première
        const categoryName = product.categories?.split(',')[0]?.trim() || '';
        let foundCategory = categories.find(c => 
          categoryName.toLowerCase().includes(c.name.toLowerCase()) ||
          c.name.toLowerCase().includes(categoryName.toLowerCase())
        );
        
        if (!foundCategory) {
          foundCategory = categories[0];
        }
        categoryId = foundCategory.id;

        // Composition (priorité au texte français)
        composition = product.ingredients_text_fr || product.ingredients_text || 'Composition non disponible';

        // Additifs
        additives = openFoodFactsService.formatAdditives(product.additives_tags);

        // Score nutritionnel
        nutritionScore = openFoodFactsService.convertNutriScore(product.nutriscore_grade);
        colorCode = openFoodFactsService.convertColorCode(product.nutriscore_grade);
      } else {
        // Produit non trouvé sur Open Food Facts - rediriger vers saisie manuelle
        console.log('⚠️ Produit non trouvé sur Open Food Facts, redirection vers saisie manuelle');
        // Toujours rediriger vers la saisie manuelle pour que l'utilisateur choisisse la bonne marque
        navigation.navigate('AddProductFromScan', { barcode });
        return;
      }

      // 3. Créer le produit
      const newProduct = await productService.createProduct({
        name: productName,
        brand_id: brandId,
        category_id: categoryId,
        barcode: barcode,
        composition: composition,
        additives: additives,
        nutrition_score: nutritionScore,
        color_code: colorCode,
      });

      // 4. Afficher un message de succès et rediriger
      Alert.alert(
        'Produit ajouté',
        offProduct && offProduct.product
          ? `Le produit "${productName}" a été reconnu et ajouté avec ses informations réelles.`
          : `Le produit "${productName}" a été ajouté. Les informations peuvent être complétées.`,
        [
          {
            text: 'Voir le produit',
            onPress: () => {
              navigation.navigate('ProductDetails', { productId: newProduct.data.id });
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('Erreur ajout automatique:', error);
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || error.message 
        || 'Impossible d\'ajouter le produit automatiquement.';
      
      // Si l'erreur est liée à l'authentification
      if (error.response?.status === 401) {
        Alert.alert(
          'Authentification requise',
          'Vous devez être connecté pour ajouter un produit. Veuillez vous connecter.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert(
          'Erreur',
          errorMessage,
          [
            {
              text: 'Réessayer',
              onPress: () => setScanned(false),
            },
            {
              text: 'Retour',
              style: 'cancel',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      }
    }
  };

  const handleBarCodeScanned = async (result: BarcodeScanningResult) => {
    if (scanned || loading) return;

    const barcode = result.data;
    if (!barcode) return;

    setScanned(true);
    setLoading(true);

    try {
      console.log('📷 Code-barres scanné:', barcode);
      
      // Rechercher le produit par code-barres
      const response = await productService.getProductByBarcode(barcode);
      
      if (response.data && response.data.length > 0) {
        const product = response.data[0];
        // Naviguer vers les détails du produit
        navigation.navigate('ProductDetails', { productId: product.id });
      } else {
        // Produit non trouvé - ajouter automatiquement
        await addProductAutomatically(barcode);
      }
    } catch (error: any) {
      console.error('Erreur scan:', error);
      Alert.alert(
        'Erreur',
        'Impossible de récupérer les informations du produit. Vérifiez votre connexion.',
        [
          {
            text: 'Réessayer',
            onPress: () => setScanned(false),
          },
          {
            text: 'Retour',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Demande de permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="camera-outline" size={80} color="#999" />
          <Text style={styles.permissionText}>
            L'accès à la caméra est nécessaire pour scanner les codes-barres
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
          >
            <Text style={styles.permissionButtonText}>Autoriser la caméra</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={cameraFacing}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: [
            'ean13',
            'ean8',
            'upc_a',
            'upc_e',
            'code128',
            'code39',
          ],
        }}
      >
        {/* Overlay avec cadre de scan */}
        <View style={styles.overlay}>
          {/* Zone de scan au centre */}
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              {/* Coins du cadre */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Text style={styles.scanHint}>
              Positionnez le code-barres dans le cadre
            </Text>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Scanner un produit</Text>
            <TouchableOpacity
              style={styles.switchCameraButton}
              onPress={() => setCameraFacing(cameraFacing === 'back' ? 'front' : 'back')}
            >
              <Ionicons name="camera-reverse" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FFFFFF" />
                <Text style={styles.loadingText}>Recherche du produit...</Text>
              </View>
            )}
            {!loading && (
              <>
                <Text style={styles.footerText}>
                  Scannez le code-barres d'un produit
                </Text>
                {Platform.OS === 'web' && (
                  <Text style={styles.webHint}>
                    💡 Utilisez la webcam de votre ordinateur
                  </Text>
                )}
              </>
            )}
          </View>
        </View>
      </CameraView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  permissionText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  switchCameraButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: width * 0.8,
    height: width * 0.4,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#2196F3',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  scanHint: {
    marginTop: 30,
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  footer: {
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  webHint: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.8,
  },
  loadingContainer: {
    alignItems: 'center',
  },
});

