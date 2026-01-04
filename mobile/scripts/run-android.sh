#!/bin/bash

# Script pour compiler et installer l'application Android sur l'émulateur
# Sans avoir besoin d'Expo Go

set -e

echo "🚀 Compilation et installation de l'application Android..."
echo ""

# Aller dans le dossier mobile
cd "$(dirname "$0")/.."

# S'assurer que local.properties existe
if [ ! -f "android/local.properties" ]; then
  ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}"
  echo "📝 Création de local.properties..."
  echo "sdk.dir=$ANDROID_SDK_ROOT" > android/local.properties
fi

# Configurer Java 17 si disponible
export JAVA_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null || echo "")
if [ -n "$JAVA_HOME" ]; then
    echo "✅ Java 17 configuré: $JAVA_HOME"
fi

# Vérifier que l'émulateur est démarré (optionnel, expo run:android le fait aussi)
if command -v adb &> /dev/null; then
    echo "📱 Vérification de l'émulateur Android..."
    if adb devices | grep -q "device$"; then
        echo "✅ Émulateur détecté"
        # Configurer le port forwarding pour Android
        echo "🔗 Configuration du port forwarding..."
        adb reverse tcp:8081 tcp:8081 2>/dev/null || true
    else
        echo "⚠️  Aucun appareil détecté, mais expo run:android va essayer de démarrer l'émulateur"
    fi
    echo ""
fi

# Compiler et installer l'APK
# expo run:android démarre automatiquement Metro Bundler et installe l'APK
echo "🔨 Compilation et installation de l'application..."
echo "   (Metro Bundler sera démarré automatiquement)"
echo ""

npx expo run:android

echo ""
echo "✅ Application installée avec succès!"
echo ""
echo "💡 L'application devrait maintenant s'afficher sur votre émulateur."

