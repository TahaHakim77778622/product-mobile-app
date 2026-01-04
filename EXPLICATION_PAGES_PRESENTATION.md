# 📱 Explication Détaillée de Chaque Page - ProductInfo

## 🎯 Vue d'ensemble de l'application

**ProductInfo** est une application mobile de scan de produits alimentaires marocains qui permet aux utilisateurs de scanner des codes-barres, consulter les informations nutritionnelles, et gérer leurs produits favoris.

---

## 1️⃣ Page de Connexion (LoginScreen)

### 📍 **Rôle principal**
Première page visible pour les utilisateurs non connectés. Permet l'authentification dans l'application.

### 🔧 **Fonctionnalités détaillées**

1. **Formulaire de connexion**
   - **Champ Email** : Saisie de l'adresse email de l'utilisateur
   - **Champ Mot de passe** : Saisie sécurisée (masqué par défaut)
   - **Validation** : Vérifie que les champs ne sont pas vides avant l'envoi

2. **Bouton de connexion**
   - Appel à l'API backend (`/api/login`)
   - Affichage d'un indicateur de chargement pendant la requête
   - Gestion des erreurs (email/mot de passe incorrect)

3. **Navigation**
   - Lien vers la page d'inscription ("S'inscrire")
   - Redirection automatique vers la liste des produits après connexion réussie

4. **Informations affichées**
   - Compte de test visible : `admin@productinfo.com / password`
   - Design moderne avec icône de code-barres

### 🔐 **Sécurité**
- Les mots de passe sont hashés côté backend (Laravel)
- Utilisation de tokens d'authentification (Laravel Sanctum)
- Validation côté client et serveur

### 💾 **Stockage**
- Le token d'authentification est stocké dans AsyncStorage
- Les informations utilisateur sont sauvegardées localement

---

## 2️⃣ Page d'Inscription (RegisterScreen)

### 📍 **Rôle principal**
Permet aux nouveaux utilisateurs de créer un compte dans l'application.

### 🔧 **Fonctionnalités détaillées**

1. **Formulaire d'inscription**
   - **Nom complet** : Obligatoire, auto-capitalisation
   - **Email** : Obligatoire, validation du format email
   - **Mot de passe** : Minimum 8 caractères, affichage/masquage avec icône œil
   - **Confirmation mot de passe** : Doit correspondre au mot de passe

2. **Validation en temps réel**
   - Vérification que tous les champs sont remplis
   - Validation du format email (présence de @)
   - Vérification de la longueur du mot de passe (min. 8 caractères)
   - Comparaison des deux mots de passe

3. **Enregistrement dans la base de données**
   - Appel à l'API `/api/register`
   - Création automatique dans la table `users` avec :
     - `name` : Nom complet
     - `email` : Email (unique)
     - `password` : Hashé avec bcrypt
     - `role` : `user` par défaut
   - Génération automatique d'un token d'authentification
   - Connexion automatique après inscription réussie

4. **Gestion des erreurs**
   - Affichage des erreurs de validation du serveur
   - Messages d'erreur spécifiques (email déjà utilisé, etc.)

### 🔄 **Navigation**
- Bouton retour vers la page de connexion
- Redirection automatique vers l'application après inscription

---

## 3️⃣ Page Liste des Produits (ProductListScreen)

### 📍 **Rôle principal**
Page principale de l'application. Affiche tous les produits disponibles et permet la recherche.

### 🔧 **Fonctionnalités détaillées**

1. **En-tête avec informations**
   - Titre "ProductInfo" et sous-titre
   - Bouton favoris (icône cœur) → Navigation vers la page des favoris
   - Bouton admin (si utilisateur admin) → Navigation vers la gestion des produits
   - Bouton déconnexion

2. **Bouton de scan principal (style Yuka)**
   - Grand bouton bleu visible en haut
   - Icône de scan
   - Texte "Scanner un produit"
   - Navigation vers l'écran de scan

3. **Barre de recherche**
   - Recherche en temps réel
   - Recherche dans : nom, code-barres, composition
   - Recherche côté API et cache local (SQLite)

4. **Liste des produits**
   - Affichage en cartes (ProductCard)
   - Chaque carte affiche :
     - Nom du produit
     - Marque et catégorie
     - Score nutritionnel (badge coloré A-E)
     - Code couleur (vert/orange/rouge)
     - Bouton favori (cœur)
   - Pull-to-refresh : glisser vers le bas pour actualiser

5. **Gestion des favoris**
   - Ajout/retrait d'un produit aux favoris
   - Synchronisation avec l'API et la base locale
   - Indicateur visuel (cœur rempli si favori)

6. **Mode hors ligne**
   - Si l'API n'est pas accessible, chargement depuis SQLite local
   - Message d'alerte informant l'utilisateur

7. **Rechargement automatique**
   - Recharge les produits quand l'écran revient au focus
   - Utile après ajout/modification d'un produit

### 💾 **Stockage local**
- Les produits sont mis en cache dans SQLite
- Permet l'accès hors ligne
- Synchronisation avec l'API quand disponible

---

## 4️⃣ Page Détails du Produit (ProductDetailsScreen)

### 📍 **Rôle principal**
Affiche toutes les informations détaillées d'un produit sélectionné.

### 🔧 **Fonctionnalités détaillées**

1. **En-tête avec score**
   - Nom du produit en grand
   - Badge circulaire avec le score nutritionnel (A-E)
   - Barre de couleur sous le nom (vert/orange/rouge)

2. **Section "Informations Produit"**
   - **Marque** : Nom de la marque avec icône
   - **Catégorie** : Catégorie du produit avec icône
   - **Code-barres** : Code-barres scanné (affiché en police monospace)

3. **Section "Composition"**
   - Liste complète des ingrédients
   - Affichage dans une carte blanche

4. **Section "Additifs Alimentaires"** (si présents)
   - Liste des additifs (ex: E300, E322)
   - Affichage dans une carte orange pour attirer l'attention

5. **Section "Score Nutritionnel"**
   - Indicateur de couleur (vert/orange/rouge)
   - Note (A, B, C, D, E)
   - Description textuelle :
     - A : "Excellent choix nutritionnel"
     - B : "Bon choix nutritionnel"
     - C : "Choix acceptable"
     - D : "À consommer avec modération"
     - E : "À éviter"

6. **Enregistrement dans l'historique**
   - Chaque consultation enregistre le scan dans `scan_histories`
   - Permet de suivre les produits consultés

### 🔄 **Chargement des données**
- Priorité à l'API (données à jour)
- Fallback sur SQLite local si l'API n'est pas accessible
- Gestion des erreurs avec messages clairs

---

## 5️⃣ Page Scanner de Codes-barres (BarcodeScannerScreen)

### 📍 **Rôle principal**
Permet de scanner le code-barres d'un produit avec la caméra (webcam sur PC, caméra sur mobile).

### 🔧 **Fonctionnalités détaillées**

1. **Gestion des permissions**
   - Demande d'autorisation d'accès à la caméra
   - Message explicatif si la permission est refusée
   - Bouton pour réessayer

2. **Interface de scan**
   - Vue caméra en plein écran
   - Cadre de scan au centre avec coins arrondis
   - Overlay semi-transparent pour guider l'utilisateur
   - Instructions : "Positionnez le code-barres dans le cadre"

3. **Contrôles**
   - Bouton fermer (retour)
   - Bouton basculer caméra (frontale/arrière)
   - Sur web : utilise la webcam par défaut

4. **Types de codes-barres supportés**
   - EAN13, EAN8
   - UPC-A, UPC-E
   - Code128, Code39

5. **Traitement après scan**
   - **Si le produit existe** :
     - Recherche dans la base de données par code-barres
     - Navigation automatique vers les détails du produit
   
   - **Si le produit n'existe pas** :
     - Tentative de récupération depuis Open Food Facts
     - Si trouvé : ajout automatique avec les vraies données
     - Si non trouvé : redirection vers la saisie manuelle

6. **Détection intelligente de la marque**
   - Recherche exacte (insensible à la casse)
   - Recherche partielle (contient/est contenu)
   - Recherche par mots-clés communs
   - Détection depuis le nom du produit

7. **Intégration Open Food Facts**
   - Récupération automatique des informations :
     - Nom du produit (priorité au français)
     - Marque
     - Composition
     - Additifs
     - Score nutritionnel (Nutri-Score)
   - Conversion automatique des données au format de l'application

### ⚠️ **Gestion des erreurs**
- Erreur réseau : message avec option de réessayer
- Produit non trouvé : redirection vers saisie manuelle
- Erreur d'authentification : message et retour

---

## 6️⃣ Page Ajout de Produit (AddProductFromScanScreen)

### 📍 **Rôle principal**
Permet d'ajouter manuellement un produit après un scan si celui-ci n'est pas trouvé automatiquement.

### 🔧 **Fonctionnalités détaillées**

1. **Affichage du code-barres scanné**
   - Carte bleue en haut affichant le code-barres
   - Permet de vérifier que le bon code a été scanné

2. **Chargement automatique depuis Open Food Facts**
   - Tentative de récupération des données
   - Pré-remplissage automatique des champs si trouvé :
     - Nom du produit
     - Composition
     - Additifs
     - Score nutritionnel

3. **Détection automatique de la marque**
   - Quand l'utilisateur tape le nom du produit
   - Détection de la marque dans le nom (ex: "Sidi Ali" dans "Sidi Ali 33cl")
   - Sélection automatique de la marque si trouvée

4. **Formulaire complet**
   - **Nom du produit** : Obligatoire, détection automatique de marque
   - **Marque** : Sélection dans une liste déroulante (modal)
   - **Catégorie** : Sélection dans une liste déroulante (modal)
   - **Composition** : Zone de texte multiligne, obligatoire
   - **Additifs** : Optionnel (ex: E300, E322)
   - **Score nutritionnel** : Sélection parmi A, B, C, D, E (boutons colorés)
   - **Code couleur** : Vert, Orange, Rouge (avec indicateur visuel)

5. **Sélecteurs (Modals)**
   - Marque : Liste scrollable de toutes les marques disponibles
   - Catégorie : Liste scrollable de toutes les catégories
   - Indicateur visuel pour la sélection (checkmark)

6. **Validation**
   - Vérification que tous les champs obligatoires sont remplis
   - Messages d'erreur clairs

7. **Soumission**
   - Création du produit via l'API
   - Message de succès
   - Option de voir le produit créé immédiatement

### 🎯 **Avantages**
- Permet d'ajouter des produits marocains non présents dans Open Food Facts
- Détection intelligente pour éviter les erreurs de marque
- Interface intuitive avec pré-remplissage automatique

---

## 7️⃣ Page Favoris (FavoritesScreen)

### 📍 **Rôle principal**
Affiche tous les produits que l'utilisateur a ajoutés à ses favoris.

### 🔧 **Fonctionnalités détaillées**

1. **En-tête**
   - Titre "Mes Favoris"
   - Compteur de produits favoris (ex: "5 produits favoris")

2. **Liste des favoris**
   - Affichage en cartes (même style que la liste principale)
   - Chaque produit affiche :
     - Nom, marque, catégorie
     - Score nutritionnel
     - Bouton favori (toujours rempli)
   - Clic sur une carte → Navigation vers les détails

3. **Gestion des favoris**
   - Retirer un produit des favoris (clic sur le cœur)
   - Synchronisation avec l'API
   - Mise à jour immédiate de l'affichage

4. **Pull-to-refresh**
   - Glisser vers le bas pour actualiser
   - Synchronisation avec l'API

5. **État vide**
   - Message si aucun favori
   - Icône cœur vide
   - Texte explicatif

6. **Mode hors ligne**
   - Chargement depuis SQLite local si l'API n'est pas accessible
   - Synchronisation automatique quand la connexion revient

### 💾 **Stockage**
- Favoris stockés dans la table `favorites` (MySQL)
- Cache local dans SQLite pour accès hors ligne
- Synchronisation bidirectionnelle

---

## 8️⃣ Page Gestion Admin (AdminProductScreen)

### 📍 **Rôle principal**
Interface d'administration pour gérer les produits (CRUD complet). Accessible uniquement aux utilisateurs avec le rôle "admin".

### 🔧 **Fonctionnalités détaillées**

1. **En-tête**
   - Titre "Gestion des Produits"
   - Bouton "Ajouter" pour créer un nouveau produit

2. **Liste des produits**
   - Affichage de tous les produits en cartes
   - Chaque carte affiche :
     - Nom du produit
     - Marque et catégorie
     - Score nutritionnel (badge coloré)
   - Actions disponibles :
     - **Modifier** : Ouvre le formulaire en mode édition
     - **Supprimer** : Supprime le produit (avec confirmation)

3. **Modal de création/édition**
   - Formulaire complet avec tous les champs :
     - Nom du produit
     - Marque (sélection dans liste)
     - Catégorie (sélection dans liste)
     - Code-barres (optionnel)
     - Composition
     - Additifs (optionnel)
     - Score nutritionnel (boutons A-E)
     - Code couleur (vert/orange/rouge)
   
4. **Sélecteurs de marque et catégorie**
   - Liste scrollable dans le modal
   - Sélection visuelle avec highlight
   - Facile à utiliser

5. **Sélecteur de score nutritionnel**
   - 5 boutons colorés (A, B, C, D, E)
   - Couleurs correspondant aux scores :
     - A : Vert (#10B981)
     - B : Bleu (#3B82F6)
     - C : Jaune (#F59E0B)
     - D : Rouge clair (#EF4444)
     - E : Rouge foncé (#DC2626)

6. **Validation et sauvegarde**
   - Vérification des champs obligatoires
   - Création ou modification via l'API
   - Message de succès/erreur
   - Rechargement automatique de la liste

7. **Suppression**
   - Confirmation avant suppression
   - Suppression via l'API
   - Message de succès

### 🔐 **Sécurité**
- Accessible uniquement aux admins
- Vérification du rôle côté backend
- Token d'authentification requis

---

## 🔄 Flux de Navigation

```
LoginScreen
    ↓ (S'inscrire)
RegisterScreen → ProductListScreen
    ↓ (Se connecter)
    ↓ (Connexion réussie)
    
ProductListScreen (Page principale)
    ↓ (Scanner)
BarcodeScannerScreen
    ↓ (Produit trouvé)
ProductDetailsScreen
    ↓ (Produit non trouvé)
AddProductFromScanScreen → ProductDetailsScreen
    
ProductListScreen
    ↓ (Favoris)
FavoritesScreen → ProductDetailsScreen
    
ProductListScreen
    ↓ (Admin - si admin)
AdminProductScreen
```

---

## 🎨 Design et UX

### **Couleurs principales**
- **Bleu principal** : #2196F3 (boutons, liens)
- **Violet** : #6366F1 (éléments secondaires)
- **Scores** : Vert (A-B), Jaune (C), Orange (D), Rouge (E)
- **Fond** : #F9FAFB (gris clair)
- **Cartes** : Blanc (#FFFFFF)

### **Principes de design**
- **Cartes** : Design moderne avec ombres légères
- **Icônes** : Ionicons pour cohérence
- **Typographie** : Titres en gras, textes lisibles
- **Espacement** : Marges et paddings généreux
- **Animations** : Transitions fluides entre écrans

---

## 💡 Points techniques importants pour la présentation

1. **Architecture**
   - Frontend : React Native avec Expo
   - Backend : Laravel (PHP) avec API REST
   - Base de données : MySQL (principal) + SQLite (cache local)

2. **Authentification**
   - Laravel Sanctum pour les tokens
   - Stockage sécurisé des tokens
   - Vérification du rôle utilisateur

3. **Intégration externe**
   - Open Food Facts API pour récupérer les données produits
   - Détection intelligente de marque
   - Conversion automatique des données

4. **Mode hors ligne**
   - Cache SQLite pour accès hors ligne
   - Synchronisation automatique
   - Gestion des erreurs réseau

5. **Performance**
   - Chargement optimisé des données
   - Cache local pour rapidité
   - Pull-to-refresh pour actualisation

---

## 📊 Statistiques et données

- **Plus de 50 produits marocains** pré-enregistrés
- **30+ marques marocaines** (Centrale Danone, Sidi Ali, Oulmès, etc.)
- **8 catégories** (Produits laitiers, Eaux et boissons, etc.)
- **Système de scores** : A (excellent) à E (à éviter)

---

## 🎯 Points à mettre en avant lors de la présentation

1. ✅ **Fonctionnalité complète** : Scan, recherche, favoris, gestion admin
2. ✅ **Design moderne** : Interface inspirée de Yuka, intuitive
3. ✅ **Intégration intelligente** : Open Food Facts + détection automatique
4. ✅ **Mode hors ligne** : Fonctionne même sans connexion
5. ✅ **Sécurité** : Authentification, rôles utilisateurs
6. ✅ **Produits marocains** : Base de données spécialisée
7. ✅ **Expérience utilisateur** : Navigation fluide, messages clairs

---

**Bon courage pour votre présentation ! 🚀**



