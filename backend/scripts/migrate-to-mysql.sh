#!/bin/bash

# Script de migration vers MySQL
# Usage: ./scripts/migrate-to-mysql.sh

set -e

echo "🚀 Migration vers MySQL"
echo "======================"
echo ""

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Vérifier que MySQL est installé
if ! command -v mysql &> /dev/null; then
    echo -e "${RED}❌ MySQL n'est pas installé${NC}"
    echo "Installez MySQL avec: brew install mysql"
    exit 1
fi

# Vérifier que MySQL est démarré
if ! brew services list | grep mysql | grep -q started; then
    echo -e "${YELLOW}⚠️  MySQL n'est pas démarré${NC}"
    echo "Démarrage de MySQL..."
    brew services start mysql
    sleep 3
fi

echo -e "${GREEN}✅ MySQL est démarré${NC}"
echo ""

# Demander les informations de connexion
read -p "Nom d'utilisateur MySQL (défaut: root): " DB_USER
DB_USER=${DB_USER:-root}

read -sp "Mot de passe MySQL: " DB_PASS
echo ""

read -p "Nom de la base de données (défaut: product_info): " DB_NAME
DB_NAME=${DB_NAME:-product_info}

# Créer la base de données
echo ""
echo "📦 Création de la base de données..."
mysql -u "$DB_USER" -p"$DB_PASS" <<EOF
CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE $DB_NAME;
SHOW TABLES;
EOF

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Base de données créée avec succès${NC}"
else
    echo -e "${RED}❌ Erreur lors de la création de la base de données${NC}"
    exit 1
fi

# Mettre à jour le fichier .env
echo ""
echo "📝 Mise à jour du fichier .env..."

ENV_FILE=".env"

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}⚠️  Fichier .env non trouvé, création depuis .env.example${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
    else
        echo -e "${RED}❌ Fichier .env.example non trouvé${NC}"
        exit 1
    fi
fi

# Mettre à jour les paramètres de base de données
sed -i.bak "s/^DB_CONNECTION=.*/DB_CONNECTION=mysql/" "$ENV_FILE"
sed -i.bak "s/^DB_HOST=.*/DB_HOST=127.0.0.1/" "$ENV_FILE"
sed -i.bak "s/^DB_PORT=.*/DB_PORT=3306/" "$ENV_FILE"
sed -i.bak "s/^DB_DATABASE=.*/DB_DATABASE=$DB_NAME/" "$ENV_FILE"
sed -i.bak "s/^DB_USERNAME=.*/DB_USERNAME=$DB_USER/" "$ENV_FILE"

# Demander le mot de passe pour .env
read -sp "Mot de passe pour .env (peut être différent): " ENV_PASS
echo ""
sed -i.bak "s/^DB_PASSWORD=.*/DB_PASSWORD=$ENV_PASS/" "$ENV_FILE"

# Supprimer le fichier de backup
rm -f "$ENV_FILE.bak"

echo -e "${GREEN}✅ Fichier .env mis à jour${NC}"

# Lancer les migrations
echo ""
echo "🔄 Lancement des migrations..."
php artisan migrate:fresh

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Migrations terminées avec succès${NC}"
else
    echo -e "${RED}❌ Erreur lors des migrations${NC}"
    exit 1
fi

# Remplir avec les données
echo ""
read -p "Voulez-vous remplir la base avec les données de test? (o/n): " SEED
if [[ $SEED =~ ^[Oo]$ ]]; then
    echo "🌱 Remplissage de la base de données..."
    php artisan db:seed --class=RealProductsSeeder
    echo -e "${GREEN}✅ Base de données remplie${NC}"
fi

echo ""
echo -e "${GREEN}🎉 Migration terminée avec succès!${NC}"
echo ""
echo "Vous pouvez maintenant utiliser MySQL pour votre projet."
echo "Vérifiez la connexion avec: php artisan tinker"


