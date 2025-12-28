#!/bin/bash
# filepath: prepare-layer.sh

set -e  # Exit on error

echo "🧹 Cleaning up old layer..."
rm -rf infra/layers/nodejs
rm -rf infra/layers/temp

echo "📦 Creating temporary directory..."
mkdir -p infra/layers/temp
mkdir -p infra/layers/nodejs

echo "📋 Copying package files..."
cp package.json infra/layers/temp/
cp package-lock.json infra/layers/temp/ 2>/dev/null || echo "⚠️  No package-lock.json found"

echo "📦 Installing production dependencies only..."
cd infra/layers/temp
npm ci --omit=dev --production || npm install --omit=dev --production
cd ../../..

echo "📁 Moving node_modules to layer..."
mv infra/layers/temp/node_modules infra/layers/nodejs/


echo "🧹 Cleaning up temporary files..."
rm -rf infra/layers/temp

# Move all template files to dist/template
mkdir -p dist/template
cp -a ./template/. ./dist/template/

