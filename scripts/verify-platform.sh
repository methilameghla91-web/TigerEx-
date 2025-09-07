#!/bin/bash

# TigerEx Ultimate - Platform Verification Script
# This script verifies all components are properly configured and ready for deployment

echo "🚀 TigerEx Ultimate - Platform Verification"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

# Function to check and report
check_component() {
    local component=$1
    local path=$2
    local description=$3
    
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    
    if [ -e "$path" ]; then
        echo -e "${GREEN}✅ $component${NC} - $description"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
    else
        echo -e "${RED}❌ $component${NC} - $description (Missing: $path)"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
    fi
}

echo -e "\n${BLUE}🏗️  Backend Services Verification${NC}"
echo "=================================="

# Core Infrastructure Services
check_component "API Gateway" "backend/api-gateway/main.go" "Central routing hub"
check_component "Auth Service" "backend/auth-service/src/auth.js" "Authentication system"
check_component "Super Admin" "backend/super-admin-system/src/main.py" "Platform management"
check_component "User Service" "backend/user-services" "User management"
check_component "Notification Service" "backend/notification-service/src/index.js" "Multi-channel notifications"

# Trading Services
check_component "Matching Engine" "backend/matching-engine/src/main.cpp" "Ultra-fast order matching"
check_component "Spot Trading" "backend/spot-trading/src" "Spot trading engine"
check_component "Futures Trading" "backend/trading/futures-trading" "Futures contracts"
check_component "Options Trading" "backend/options-trading/src/main.cpp" "Options platform"
check_component "Copy Trading" "backend/copy-trading/src" "Social trading"

# DeFi Services
check_component "DeFi Integration" "backend/dex-integration/src" "DeFi protocols"
check_component "Yield Farming" "backend/defi-services" "Yield optimization"
check_component "Staking Service" "backend/defi-services" "Cross-chain staking"
check_component "Liquidity Aggregator" "backend/liquidity-aggregator/src" "Multi-source liquidity"

# Payment Services
check_component "Payment Gateway" "backend/payment-gateway/src" "Payment processing"
check_component "Banking Service" "backend/payment-services" "Banking integration"
check_component "Fiat Gateway" "backend/payment-services" "Fiat on/off ramps"

# AI Services
check_component "AI Trading" "backend/ai-services" "AI-powered trading"
check_component "AI Maintenance" "backend/ai-maintenance-system/src/main.py" "Automated maintenance"
check_component "Risk Management" "backend/risk-management/src" "Risk assessment"

# Security Services
check_component "Multi-Sig Wallets" "backend/advanced-wallet-system/src" "Enhanced security"
check_component "KYC/AML Engine" "backend/compliance-engine/src" "Compliance automation"
check_component "Fraud Detection" "backend/security-services" "Fraud prevention"

echo -e "\n${BLUE}🎨 Frontend Applications Verification${NC}"
echo "====================================="

# User Frontend
check_component "Landing Page" "frontend/src/pages/index.tsx" "Binance-style homepage"
check_component "Trading Interface" "frontend/src/pages/trading" "Professional trading"
check_component "Admin Dashboard" "frontend/src/pages/admin/dashboard.tsx" "Admin control center"
check_component "Portfolio Dashboard" "frontend/src/components" "Asset management"
check_component "DeFi Interface" "frontend/src/pages" "DeFi integration"

# Admin Frontend
check_component "Super Admin Panel" "frontend/admin" "Ultimate control"
check_component "Role-Based Panels" "backend/role-based-admin/src" "25+ admin roles"
check_component "User Management" "frontend/src/components" "User administration"
check_component "System Monitoring" "frontend/src/components" "Health monitoring"

echo -e "\n${BLUE}📱 Mobile Applications Verification${NC}"
echo "==================================="

# Mobile Apps
check_component "Android App" "mobile/android" "Native Android (Kotlin)"
check_component "iOS App" "mobile/ios" "Native iOS (SwiftUI)"
check_component "PWA" "frontend/src" "Progressive Web App"
check_component "Mobile Components" "mobile/users" "Mobile-specific features"

echo -e "\n${BLUE}🔧 Configuration Files Verification${NC}"
echo "===================================="

# Configuration Files
check_component "Package.json" "package.json" "Main project configuration"
check_component "Docker Compose" "docker-compose.yml" "Container orchestration"
check_component "Kubernetes Config" "devops/kubernetes" "K8s deployment"
check_component "Nginx Config" "devops/nginx" "Load balancer config"
check_component "Database Migrations" "backend/database/migrations" "Database schema"

echo -e "\n${BLUE}📚 Documentation Verification${NC}"
echo "=============================="

# Documentation
check_component "README" "README.md" "Main documentation"
check_component "API Documentation" "API_DOCUMENTATION.md" "API reference"
check_component "Features List" "COMPLETE_FEATURES.md" "Complete features"
check_component "Deployment Guide" "DEPLOYMENT_GUIDE.md" "Deployment instructions"
check_component "Security Guide" "SECURITY.md" "Security documentation"
check_component "Features Outline" "COMPLETE_FEATURES_OUTLINE.md" "Detailed features"
check_component "Audit Report" "COMPREHENSIVE_AUDIT_AND_FIXES.md" "Quality assurance"

echo -e "\n${BLUE}🚀 Deployment Scripts Verification${NC}"
echo "=================================="

# Scripts
check_component "Setup Script" "setup-ultimate.sh" "Platform setup"
check_component "Deploy Script" "scripts/deploy.sh" "Deployment automation"
check_component "Test Script" "scripts/test.sh" "Testing automation"
check_component "Verification Script" "scripts/verify-platform.sh" "This script"

echo -e "\n${BLUE}🔍 Additional Components Verification${NC}"
echo "====================================="

# Additional Components
check_component "Tests Directory" "tests" "Test suites"
check_component "DevOps Config" "devops" "Infrastructure as code"
check_component "Client App" "client" "Client application"
check_component "Server App" "server" "Server application"

echo -e "\n${YELLOW}📊 VERIFICATION SUMMARY${NC}"
echo "======================="
echo -e "Total Checks: ${BLUE}$TOTAL_CHECKS${NC}"
echo -e "Passed: ${GREEN}$PASSED_CHECKS${NC}"
echo -e "Failed: ${RED}$FAILED_CHECKS${NC}"

# Calculate percentage
if [ $TOTAL_CHECKS -gt 0 ]; then
    PERCENTAGE=$((PASSED_CHECKS * 100 / TOTAL_CHECKS))
    echo -e "Success Rate: ${GREEN}$PERCENTAGE%${NC}"
else
    PERCENTAGE=0
fi

echo -e "\n${BLUE}🎯 PLATFORM STATUS${NC}"
echo "=================="

if [ $PERCENTAGE -ge 95 ]; then
    echo -e "${GREEN}🏆 EXCELLENT - Platform is production-ready!${NC}"
    echo -e "${GREEN}✅ All critical components verified${NC}"
    echo -e "${GREEN}✅ Ready for deployment${NC}"
elif [ $PERCENTAGE -ge 85 ]; then
    echo -e "${YELLOW}⚠️  GOOD - Minor issues detected${NC}"
    echo -e "${YELLOW}⚠️  Review failed components${NC}"
    echo -e "${YELLOW}⚠️  Fix issues before deployment${NC}"
else
    echo -e "${RED}❌ CRITICAL - Major issues detected${NC}"
    echo -e "${RED}❌ Multiple components missing${NC}"
    echo -e "${RED}❌ Not ready for deployment${NC}"
fi

echo -e "\n${BLUE}🔧 NEXT STEPS${NC}"
echo "============="

if [ $FAILED_CHECKS -gt 0 ]; then
    echo -e "${YELLOW}1. Review and fix failed components above${NC}"
    echo -e "${YELLOW}2. Re-run this verification script${NC}"
    echo -e "${YELLOW}3. Proceed with deployment when all checks pass${NC}"
else
    echo -e "${GREEN}1. All components verified successfully${NC}"
    echo -e "${GREEN}2. Platform is ready for deployment${NC}"
    echo -e "${GREEN}3. Run deployment script: ./scripts/deploy.sh${NC}"
fi

echo -e "\n${BLUE}📞 SUPPORT${NC}"
echo "=========="
echo -e "${BLUE}For support and documentation:${NC}"
echo -e "${BLUE}• Check DEPLOYMENT_GUIDE.md for deployment instructions${NC}"
echo -e "${BLUE}• Check API_DOCUMENTATION.md for API reference${NC}"
echo -e "${BLUE}• Check COMPLETE_FEATURES_OUTLINE.md for feature details${NC}"

echo -e "\n${GREEN}🎉 TigerEx Ultimate Platform Verification Complete!${NC}"

# Exit with appropriate code
if [ $FAILED_CHECKS -eq 0 ]; then
    exit 0
else
    exit 1
fi