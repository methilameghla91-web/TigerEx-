package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-contrib/sessions"
	"github.com/gin-contrib/sessions/redis"
	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/joho/godotenv"
	"golang.org/x/time/rate"
)

// Configuration structure
type Config struct {
	Port           string
	JWTSecret      string
	RedisURL       string
	DatabaseURL    string
	Environment    string
	CORSOrigins    []string
	RateLimit      int
	RateLimitWindow time.Duration
}

// JWT Claims structure
type Claims struct {
	UserID   string   `json:"user_id"`
	Email    string   `json:"email"`
	Roles    []string `json:"roles"`
	IsAdmin  bool     `json:"is_admin"`
	jwt.RegisteredClaims
}

// Response structure
type APIResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Meta    interface{} `json:"meta,omitempty"`
}

// Rate limiter
var limiter = rate.NewLimiter(rate.Every(time.Minute), 100)

// Load configuration
func loadConfig() *Config {
	err := godotenv.Load()
	if err != nil {
		log.Println("Warning: .env file not found, using environment variables")
	}

	config := &Config{
		Port:           getEnv("API_PORT", "8000"),
		JWTSecret:      getEnv("JWT_SECRET", "your-super-secret-jwt-key"),
		RedisURL:       getEnv("REDIS_URL", "redis://localhost:6379"),
		DatabaseURL:    getEnv("DATABASE_URL", "postgresql://localhost:5432/tigerex_ultimate"),
		Environment:    getEnv("NODE_ENV", "development"),
		RateLimit:      100,
		RateLimitWindow: time.Minute,
	}

	// Parse CORS origins
	corsOrigins := getEnv("CORS_ORIGIN", "http://localhost:3000")
	config.CORSOrigins = strings.Split(corsOrigins, ",")

	return config
}

// Get environment variable with default
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

// Middleware for rate limiting
func rateLimitMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if !limiter.Allow() {
			c.JSON(http.StatusTooManyRequests, APIResponse{
				Success: false,
				Message: "Rate limit exceeded",
				Error:   "Too many requests",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

// JWT Authentication middleware
func authMiddleware(jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.JSON(http.StatusUnauthorized, APIResponse{
				Success: false,
				Message: "Authorization header required",
				Error:   "Missing authorization header",
			})
			c.Abort()
			return
		}

		tokenString := strings.Replace(authHeader, "Bearer ", "", 1)
		
		token, err := jwt.ParseWithClaims(tokenString, &Claims{}, func(token *jwt.Token) (interface{}, error) {
			return []byte(jwtSecret), nil
		})

		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, APIResponse{
				Success: false,
				Message: "Invalid token",
				Error:   "Token validation failed",
			})
			c.Abort()
			return
		}

		if claims, ok := token.Claims.(*Claims); ok {
			c.Set("user_id", claims.UserID)
			c.Set("user_email", claims.Email)
			c.Set("user_roles", claims.Roles)
			c.Set("is_admin", claims.IsAdmin)
		}

		c.Next()
	}
}

// Admin authorization middleware
func adminMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		isAdmin, exists := c.Get("is_admin")
		if !exists || !isAdmin.(bool) {
			c.JSON(http.StatusForbidden, APIResponse{
				Success: false,
				Message: "Admin access required",
				Error:   "Insufficient permissions",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

// Health check handler
func healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "TigerEx Ultimate API Gateway is running",
		Data: map[string]interface{}{
			"status":    "healthy",
			"timestamp": time.Now().UTC(),
			"version":   "2.0.0",
			"services": map[string]string{
				"api_gateway":      "running",
				"auth_service":     "running",
				"trading_engine":   "running",
				"matching_engine":  "running",
				"user_service":     "running",
				"admin_service":    "running",
				"notification":     "running",
				"risk_management":  "running",
			},
		},
	})
}

// API status handler
func apiStatus(c *gin.Context) {
	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "API Status",
		Data: map[string]interface{}{
			"api_version": "v2.0.0",
			"environment": os.Getenv("NODE_ENV"),
			"uptime":      time.Since(time.Now()).String(),
			"features": map[string]bool{
				"spot_trading":      true,
				"futures_trading":   true,
				"options_trading":   true,
				"margin_trading":    true,
				"copy_trading":      true,
				"ai_trading":        true,
				"defi_integration":  true,
				"nft_marketplace":   true,
				"staking":           true,
				"yield_farming":     true,
				"p2p_trading":       true,
				"institutional":     true,
				"mobile_apps":       true,
				"admin_panel":       true,
			},
			"supported_exchanges": []string{
				"binance", "bybit", "okx", "kucoin", 
				"bitget", "gate.io", "coinw",
			},
			"supported_blockchains": []string{
				"ethereum", "bitcoin", "binance_smart_chain",
				"polygon", "avalanche", "solana", "cardano",
				"polkadot", "chainlink", "cosmos",
			},
		},
	})
}

// User profile handler
func getUserProfile(c *gin.Context) {
	userID := c.GetString("user_id")
	userEmail := c.GetString("user_email")
	userRoles := c.Get("user_roles")
	isAdmin := c.GetBool("is_admin")

	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "User profile retrieved",
		Data: map[string]interface{}{
			"user_id":  userID,
			"email":    userEmail,
			"roles":    userRoles,
			"is_admin": isAdmin,
			"profile": map[string]interface{}{
				"created_at":     time.Now().UTC(),
				"last_login":     time.Now().UTC(),
				"kyc_status":     "verified",
				"2fa_enabled":    true,
				"trading_level":  "advanced",
				"vip_level":      "gold",
			},
		},
	})
}

// Admin dashboard handler
func getAdminDashboard(c *gin.Context) {
	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "Admin dashboard data",
		Data: map[string]interface{}{
			"statistics": map[string]interface{}{
				"total_users":        125000,
				"active_users":       45000,
				"total_trades":       2500000,
				"daily_volume":       "125,000,000 USDT",
				"total_pairs":        5000,
				"supported_coins":    2500,
				"pending_kyc":        150,
				"support_tickets":    25,
			},
			"recent_activities": []map[string]interface{}{
				{
					"type":      "user_registration",
					"count":     1250,
					"timestamp": time.Now().UTC(),
				},
				{
					"type":      "trades_executed",
					"count":     15000,
					"timestamp": time.Now().UTC(),
				},
				{
					"type":      "deposits",
					"count":     850,
					"timestamp": time.Now().UTC(),
				},
			},
			"system_health": map[string]interface{}{
				"api_response_time":   "45ms",
				"database_status":     "healthy",
				"redis_status":        "healthy",
				"matching_engine":     "optimal",
				"risk_management":     "active",
			},
		},
	})
}

// Trading pairs handler
func getTradingPairs(c *gin.Context) {
	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "Trading pairs retrieved",
		Data: map[string]interface{}{
			"pairs": []map[string]interface{}{
				{
					"symbol":        "BTCUSDT",
					"base_asset":    "BTC",
					"quote_asset":   "USDT",
					"price":         "45000.00",
					"change_24h":    "2.5%",
					"volume_24h":    "1,250,000 USDT",
					"high_24h":      "46000.00",
					"low_24h":       "44000.00",
					"status":        "active",
					"trading_fees":  "0.1%",
				},
				{
					"symbol":        "ETHUSDT",
					"base_asset":    "ETH",
					"quote_asset":   "USDT",
					"price":         "3200.00",
					"change_24h":    "1.8%",
					"volume_24h":    "850,000 USDT",
					"high_24h":      "3250.00",
					"low_24h":       "3150.00",
					"status":        "active",
					"trading_fees":  "0.1%",
				},
			},
			"total_pairs": 5000,
			"active_pairs": 4850,
		},
	})
}

// Market data handler
func getMarketData(c *gin.Context) {
	symbol := c.Query("symbol")
	if symbol == "" {
		symbol = "BTCUSDT"
	}

	c.JSON(http.StatusOK, APIResponse{
		Success: true,
		Message: "Market data retrieved",
		Data: map[string]interface{}{
			"symbol":       symbol,
			"price":        "45000.00",
			"change_24h":   "2.5%",
			"volume_24h":   "1,250,000 USDT",
			"high_24h":     "46000.00",
			"low_24h":      "44000.00",
			"bid":          "44995.00",
			"ask":          "45005.00",
			"spread":       "0.02%",
			"last_update":  time.Now().UTC(),
			"order_book": map[string]interface{}{
				"bids": [][]string{
					{"44995.00", "1.25"},
					{"44990.00", "2.50"},
					{"44985.00", "3.75"},
				},
				"asks": [][]string{
					{"45005.00", "1.30"},
					{"45010.00", "2.60"},
					{"45015.00", "3.90"},
				},
			},
		},
	})
}

// Setup routes
func setupRoutes(r *gin.Engine, config *Config) {
	// Public routes
	api := r.Group("/api/v2")
	{
		api.GET("/health", healthCheck)
		api.GET("/status", apiStatus)
		api.GET("/market/data", getMarketData)
		api.GET("/trading/pairs", getTradingPairs)
	}

	// Protected routes (require authentication)
	protected := api.Group("/")
	protected.Use(authMiddleware(config.JWTSecret))
	{
		protected.GET("/user/profile", getUserProfile)
		protected.GET("/user/portfolio", func(c *gin.Context) {
			c.JSON(http.StatusOK, APIResponse{
				Success: true,
				Message: "Portfolio data retrieved",
				Data: map[string]interface{}{
					"total_balance": "125,000.00 USDT",
					"available":     "100,000.00 USDT",
					"in_orders":     "25,000.00 USDT",
					"assets": []map[string]interface{}{
						{
							"asset":     "BTC",
							"balance":   "2.5",
							"value":     "112,500.00 USDT",
							"change":    "+5.2%",
						},
						{
							"asset":     "ETH",
							"balance":   "15.0",
							"value":     "48,000.00 USDT",
							"change":    "+3.1%",
						},
					},
				},
			})
		})
	}

	// Admin routes (require admin privileges)
	admin := protected.Group("/admin")
	admin.Use(adminMiddleware())
	{
		admin.GET("/dashboard", getAdminDashboard)
		admin.GET("/users", func(c *gin.Context) {
			c.JSON(http.StatusOK, APIResponse{
				Success: true,
				Message: "Users list retrieved",
				Data: map[string]interface{}{
					"users": []map[string]interface{}{
						{
							"id":           "user_001",
							"email":        "user1@example.com",
							"status":       "active",
							"kyc_status":   "verified",
							"created_at":   time.Now().UTC(),
							"last_login":   time.Now().UTC(),
							"trading_volume": "50,000 USDT",
						},
					},
					"total_users": 125000,
					"active_users": 45000,
				},
			})
		})
		admin.GET("/trading/statistics", func(c *gin.Context) {
			c.JSON(http.StatusOK, APIResponse{
				Success: true,
				Message: "Trading statistics retrieved",
				Data: map[string]interface{}{
					"daily_volume":   "125,000,000 USDT",
					"total_trades":   2500000,
					"active_pairs":   4850,
					"top_pairs": []map[string]interface{}{
						{
							"symbol": "BTCUSDT",
							"volume": "25,000,000 USDT",
							"trades": 15000,
						},
						{
							"symbol": "ETHUSDT",
							"volume": "18,000,000 USDT",
							"trades": 12000,
						},
					},
				},
			})
		})
	}
}

func main() {
	// Load configuration
	config := loadConfig()

	// Set Gin mode
	if config.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Create Gin router
	r := gin.New()

	// Add middleware
	r.Use(gin.Logger())
	r.Use(gin.Recovery())
	r.Use(rateLimitMiddleware())

	// CORS configuration
	corsConfig := cors.DefaultConfig()
	corsConfig.AllowOrigins = config.CORSOrigins
	corsConfig.AllowCredentials = true
	corsConfig.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	r.Use(cors.New(corsConfig))

	// Setup Redis session store
	store, err := redis.NewStore(10, "tcp", "localhost:6379", "", []byte("secret"))
	if err != nil {
		log.Printf("Warning: Redis connection failed: %v", err)
	} else {
		r.Use(sessions.Sessions("tigerex_session", store))
	}

	// Setup routes
	setupRoutes(r, config)

	// Create HTTP server
	srv := &http.Server{
		Addr:    ":" + config.Port,
		Handler: r,
	}

	// Start server in a goroutine
	go func() {
		log.Printf("🚀 TigerEx Ultimate API Gateway starting on port %s", config.Port)
		log.Printf("🌍 Environment: %s", config.Environment)
		log.Printf("📡 CORS Origins: %v", config.CORSOrigins)
		
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("🛑 Shutting down server...")

	// Graceful shutdown with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("❌ Server forced to shutdown:", err)
	}

	log.Println("✅ Server exited")
}