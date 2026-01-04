# Application Mobile de Gestion de Produits

Application mobile complète développée avec React Native (Expo) et backend Laravel 11.

## 📋 Description

Application mobile permettant de scanner ou rechercher des produits, afficher leurs informations détaillées, et permettre à un administrateur de gérer les produits via une API REST.

## 🛠️ Technologies Utilisées

### Backend
- **Laravel 11** (API REST)
- **MySQL** (Base de données principale)
- **Laravel Sanctum** (Authentification API)
- **PHP 8.2+**

### Mobile
- **React Native** avec **Expo**
- **TypeScript**
- **SQLite** (Base de données locale)
- **React Navigation**
- **Axios**

## 📁 Structure du Projet

```
.
├── backend/          # API Laravel
│   ├── app/
│   ├── database/
│   ├── routes/
│   └── ...
├── mobile/          # Application React Native
│   ├── src/
│   │   ├── api/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── db/
│   │   └── navigation/
│   └── ...
└── README.md
```

## 🚀 Installation

### Prérequis

- PHP 8.2+
- Composer
- Node.js 18+ (ou 20.x)
- MySQL
- Expo CLI

### Backend

1. Aller dans le dossier backend :
```bash
cd backend
```

2. Installer les dépendances :
```bash
composer install
```

3. Configurer le fichier `.env` :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=product_info
DB_USERNAME=root
DB_PASSWORD=
```

4. Créer la base de données :
```bash
mysql -u root -e "CREATE DATABASE product_info;"
```

5. Exécuter les migrations et seeders :
```bash
php artisan migrate
php artisan db:seed
```

6. Démarrer le serveur :
```bash
php artisan serve
```

L'API sera accessible sur `http://localhost:8000/api`

### Mobile

1. Aller dans le dossier mobile :
```bash
cd mobile
```

2. Installer les dépendances :
```bash
npm install
```

3. Démarrer l'application :
```bash
npx expo start
```

## 📚 Fonctionnalités

### Utilisateur
- Authentification (connexion/inscription)
- Recherche de produits
- Affichage de la liste des produits
- Détails d'un produit
- Synchronisation locale avec SQLite

### Administrateur
- Gestion des produits (CRUD)
- Gestion des marques
- Gestion des catégories

## 🔐 Authentification

L'API utilise Laravel Sanctum pour l'authentification. Les tokens sont stockés localement dans l'application mobile.

### Comptes par défaut

Après le seeder, vous pouvez utiliser :
- **Admin** : `admin@example.com` / `password`
- **User** : `user@example.com` / `password`

## 📱 API Endpoints

### Authentification
- `POST /api/register` - Inscription
- `POST /api/login` - Connexion
- `POST /api/logout` - Déconnexion (authentifié)
- `GET /api/me` - Informations utilisateur (authentifié)

### Produits
- `GET /api/products` - Liste des produits
- `GET /api/products/{id}` - Détails d'un produit
- `GET /api/products/search?query=...` - Recherche
- `POST /api/products` - Créer un produit (admin)
- `PUT /api/products/{id}` - Modifier un produit (admin)
- `DELETE /api/products/{id}` - Supprimer un produit (admin)

### Marques
- `GET /api/brands` - Liste des marques

### Catégories
- `GET /api/categories` - Liste des catégories

## 👤 Auteur

**Taha Hakim** - [GitHub](https://github.com/TahaHakim77778622)

## 📄 Licence

Ce projet est développé dans le cadre d'un projet scolaire.
# product-mobile-app
