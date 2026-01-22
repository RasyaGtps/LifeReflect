package database

import (
	"fmt"
	"lifereflect/config"
	"lifereflect/models"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func Connect(cfg *config.Config) {
	// First, connect to postgres database to create our database if not exists
	postgresURL := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=postgres sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword)
	
	tempDB, err := gorm.Open(postgres.Open(postgresURL), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to postgres:", err)
	}

	// Create database if not exists
	result := tempDB.Exec(fmt.Sprintf("CREATE DATABASE %s", cfg.DBName))
	if result.Error != nil {
		// Database might already exist, that's okay
		log.Printf("Database creation note: %v (might already exist)", result.Error)
	} else {
		log.Printf("Database '%s' created successfully", cfg.DBName)
	}

	// Close temp connection
	sqlDB, _ := tempDB.DB()
	sqlDB.Close()

	// Now connect to our actual database
	DB, err = gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	log.Println("Database connected successfully")
}

func Migrate() {
	err := DB.AutoMigrate(
		&models.User{},
		&models.Habit{},
		&models.Reflection{},
		&models.MentorNote{},
		&models.Insight{},
		&models.SystemLog{},
	)
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
	log.Println("Database migrated successfully")
}
