#!/bin/bash

# Start Backend Server for TravelSome
echo "🚀 Starting TravelSome Backend Server..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install express cors nodemon
fi

# Start the backend server
echo "🌐 Starting server on http://localhost:3001"
echo "📡 API available at http://localhost:3001/api"
echo "🏥 Health check: http://localhost:3001/api/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

node backend-server.js
