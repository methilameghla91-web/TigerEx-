#!/bin/bash

# TigerEx Ultimate Setup Script
# This script sets up the complete TigerEx Ultimate platform

set -e

echo "🚀 TigerEx Ultimate Setup Starting..."
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}$1${NC}"
}

# Check if required tools are installed
check_requirements() {
    print_header "🔍 Checking Requirements..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm first."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker is not installed. Some features may not work."
    fi
    
    # Check Python
    if ! command -v python3 &> /dev/null; then
        print_warning "Python 3 is not installed. Some backend services may not work."
    fi
    
    # Check Go
    if ! command -v go &> /dev/null; then
        print_warning "Go is not installed. Some backend services may not work."
    fi
    
    # Check Rust
    if ! command -v cargo &> /dev/null; then
        print_warning "Rust is not installed. Some backend services may not work."
    fi
    
    print_status "Requirements check completed."
}

# Install dependencies
install_dependencies() {
    print_header "📦 Installing Dependencies..."
    
    # Install root dependencies
    print_status "Installing root dependencies..."
    npm install
    
    # Install frontend dependencies
    if [ -d "frontend" ]; then
        print_status "Installing frontend dependencies..."
        cd frontend
        npm install
        cd ..
    fi
    
    # Install backend dependencies
    if [ -d "backend" ]; then
        print_status "Installing backend dependencies..."
        cd backend
        npm install
        cd ..
    fi
    
    # Install mobile dependencies
    if [ -d "mobile" ]; then
        print_status "Installing mobile dependencies..."
        cd mobile
        npm install
        cd ..
    fi
    
    print_status "Dependencies installation completed."
}

# Setup environment variables
setup_environment() {
    print_header "🔧 Setting up Environment..."
    
    # Create .env file if it doesn't exist
    if [ ! -f ".env" ]; then
        print_status "Creating .env file..."
        cat > .env << EOL
# TigerEx Ultimate Environment Configuration

# Application
NODE_ENV=development
PORT=3000
API_PORT=8000

# Database
DATABASE_URL=postgresql://tigerex:password@localhost:5432/tigerex_ultimate
REDIS_URL=redis://localhost:6379
MONGODB_URL=mongodb://localhost:27017/tigerex_ultimate

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ENCRYPTION_KEY=your-32-character-encryption-key-here
BCRYPT_ROUNDS=12

# External APIs
BINANCE_API_KEY=your-binance-api-key
BINANCE_SECRET_KEY=your-binance-secret-key
COINMARKETCAP_API_KEY=your-coinmarketcap-api-key
COINGECKO_API_KEY=your-coingecko-api-key

# Blockchain Networks
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/your-project-id
BINANCE_SMART_CHAIN_RPC_URL=https://bsc-dataseed.binance.org/
POLYGON_RPC_URL=https://polygon-rpc.com/

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# File Storage
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_BUCKET_NAME=tigerex-ultimate-storage
AWS_REGION=us-east-1

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret

# Social Authentication
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret

# Monitoring
SENTRY_DSN=your-sentry-dsn
DATADOG_API_KEY=your-datadog-api-key

# Feature Flags
ENABLE_AI_TRADING=true
ENABLE_COPY_TRADING=true
ENABLE_DEFI_INTEGRATION=true
ENABLE_NFT_MARKETPLACE=true
ENABLE_STAKING=true
ENABLE_YIELD_FARMING=true
ENABLE_OPTIONS_TRADING=true
ENABLE_FUTURES_TRADING=true
ENABLE_MARGIN_TRADING=true
ENABLE_P2P_TRADING=true

# Admin Settings
SUPER_ADMIN_EMAIL=admin@tigerex.com
SUPER_ADMIN_PASSWORD=change-this-password
DEFAULT_ADMIN_ROLE=super_admin

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS Settings
CORS_ORIGIN=http://localhost:3000,https://tigerex.com
CORS_CREDENTIALS=true

# Session Settings
SESSION_SECRET=your-session-secret-key
SESSION_TIMEOUT=86400000

# Logging
LOG_LEVEL=info
LOG_FILE=logs/tigerex.log

# Development
DEBUG=tigerex:*
MOCK_EXTERNAL_APIS=false
EOL
        print_status ".env file created. Please update the values with your actual configuration."
    else
        print_status ".env file already exists."
    fi
}

# Setup database
setup_database() {
    print_header "🗄️ Setting up Database..."
    
    # Check if PostgreSQL is running
    if command -v psql &> /dev/null; then
        print_status "PostgreSQL found. Setting up database..."
        # Create database if it doesn't exist
        createdb tigerex_ultimate 2>/dev/null || print_status "Database already exists."
    else
        print_warning "PostgreSQL not found. Please install and configure PostgreSQL."
    fi
    
    # Check if Redis is running
    if command -v redis-cli &> /dev/null; then
        print_status "Redis found."
    else
        print_warning "Redis not found. Please install and configure Redis."
    fi
    
    # Check if MongoDB is running
    if command -v mongosh &> /dev/null || command -v mongo &> /dev/null; then
        print_status "MongoDB found."
    else
        print_warning "MongoDB not found. Please install and configure MongoDB."
    fi
}

# Build the project
build_project() {
    print_header "🏗️ Building Project..."
    
    # Build frontend
    if [ -d "frontend" ]; then
        print_status "Building frontend..."
        cd frontend
        npm run build 2>/dev/null || print_warning "Frontend build failed or no build script found."
        cd ..
    fi
    
    # Build backend
    if [ -d "backend" ]; then
        print_status "Building backend..."
        cd backend
        npm run build 2>/dev/null || print_warning "Backend build failed or no build script found."
        cd ..
    fi
    
    print_status "Project build completed."
}

# Setup Docker (optional)
setup_docker() {
    print_header "🐳 Setting up Docker..."
    
    if command -v docker &> /dev/null; then
        if [ -f "docker-compose.yml" ]; then
            print_status "Building Docker containers..."
            docker-compose build
            print_status "Docker setup completed."
        else
            print_warning "docker-compose.yml not found."
        fi
    else
        print_warning "Docker not found. Skipping Docker setup."
    fi
}

# Create necessary directories
create_directories() {
    print_header "📁 Creating Directories..."
    
    mkdir -p logs
    mkdir -p uploads
    mkdir -p temp
    mkdir -p backups
    mkdir -p ssl
    
    print_status "Directories created."
}

# Set permissions
set_permissions() {
    print_header "🔐 Setting Permissions..."
    
    # Make scripts executable
    chmod +x scripts/*.sh 2>/dev/null || true
    chmod +x setup-ultimate.sh
    
    # Set proper permissions for log directory
    chmod 755 logs 2>/dev/null || true
    
    print_status "Permissions set."
}

# Final setup
final_setup() {
    print_header "✅ Final Setup..."
    
    print_status "TigerEx Ultimate setup completed successfully!"
    echo ""
    echo "🎉 Next Steps:"
    echo "1. Update the .env file with your actual configuration"
    echo "2. Start the databases (PostgreSQL, Redis, MongoDB)"
    echo "3. Run 'npm run migrate' to set up database schema"
    echo "4. Run 'npm run seed' to populate initial data"
    echo "5. Run 'npm run dev' to start the development server"
    echo ""
    echo "📚 Documentation: https://docs.tigerex.com"
    echo "🆘 Support: https://support.tigerex.com"
    echo ""
    echo "🚀 Happy Trading!"
}

# Main execution
main() {
    check_requirements
    install_dependencies
    setup_environment
    create_directories
    setup_database
    build_project
    setup_docker
    set_permissions
    final_setup
}

# Run main function
main "$@"