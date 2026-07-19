#!/bin/bash

echo "========================================="
echo "  TBOT OMEGA SECURITY - RAILWAY DEPLOY"
echo "========================================="
echo "NODE_VERSION: $(node -v)"
echo "NPM_VERSION: $(npm -v)"
echo "========================================="

# Install dependencies
npm install

# Create data directory if it doesn't exist
mkdir -p data

# Start the bot
npm start
