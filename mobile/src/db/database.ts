import * as SQLite from 'expo-sqlite';

// Ouvrir la base de données (nouvelle API expo-sqlite 16)
const db = SQLite.openDatabaseSync('product_info.db');

// Initialiser la base de données
export const initDatabase = async (): Promise<void> => {
  try {
    // Table products (structure similaire à MySQL mais simplifiée)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        brand_id INTEGER,
        category_id INTEGER,
        barcode TEXT,
        composition TEXT,
        additives TEXT,
        nutrition_score TEXT,
        color_code TEXT,
        image_url TEXT,
        brand_name TEXT,
        category_name TEXT,
        created_at TEXT,
        updated_at TEXT
      );
    `);

    // Table scan_histories (historique des scans)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS scan_histories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        scanned_at TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Table favorites (produits favoris)
    db.execSync(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(product_id)
      );
    `);

    console.log('✅ Base de données initialisée avec succès');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    console.error('❌ Erreur initialisation base de données:', errorMessage);
    throw new Error(`Échec de l'initialisation de la base de données: ${errorMessage}`);
  }
};

export default db;
