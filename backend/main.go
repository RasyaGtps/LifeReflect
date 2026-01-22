package main

import (
	"lifereflect/config"
	"lifereflect/database"
	"lifereflect/routes"
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

func main() {
	// Set timezone to Asia/Jakarta
	loc, err := time.LoadLocation("Asia/Jakarta")
	if err != nil {
		log.Printf("Warning: Failed to load Asia/Jakarta timezone: %v", err)
	} else {
		time.Local = loc
		log.Println("Timezone set to Asia/Jakarta (WIB)")
	}

	// Load config
	cfg := config.LoadConfig()

	// Connect to database (will auto-create if not exists)
	database.Connect(cfg)
	database.Migrate()

	// Setup Gin
	r := gin.Default()

	// CORS middleware
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Routes
	routes.SetupRoutes(r)

	// Run server
	log.Printf("Server running on port %s", cfg.Port)
	log.Printf("API Documentation: http://localhost:%s/docs", cfg.Port)
	r.Run(":" + cfg.Port)
}
