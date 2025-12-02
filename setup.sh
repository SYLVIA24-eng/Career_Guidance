#!/bin/bash

echo "🚀 Setting up Career Guidance Platform (React + Express + MySQL)"
echo "================================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Setup Backend
echo "📦 Setting up backend..."
cd backend

# Install dependencies
npm install

# Create database
echo "🗄️  Creating database..."
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS career_guidance_react;"

# Run migrations
echo "🔄 Running database migrations..."
npm run migrate

# Seed database
echo "🌱 Seeding database with sample data..."
npm run seed

echo "✅ Backend setup complete!"

# Setup Frontend
echo "📦 Setting up frontend..."
cd ../frontend

# Install dependencies
npm install

echo "✅ Frontend setup complete!"

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "To start the application:"
echo "1. Backend:  cd backend && npm run dev"
echo "2. Frontend: cd frontend && npm start"
echo ""
echo "Default login credentials:"
echo "- Admin: admin@careerpath.ls / password"
echo "- Institute: info@limkokwing.ac.ls / password"
echo "- Student: student1@example.com / password"
echo ""
echo "Backend will run on: http://localhost:5000"
echo "Frontend will run on: http://localhost:3000"