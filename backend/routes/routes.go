package routes

import (
	"lifereflect/handlers"
	"lifereflect/middleware"
	"lifereflect/models"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	// Health check
	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "Welcome to LifeReflect API",
			"version": "1.0.0",
			"docs":    "/docs",
		})
	})

	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "healthy"})
	})

	// API Documentation
	r.GET("/docs", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"title":   "LifeReflect API Documentation",
			"version": "1.0.0",
			"endpoints": gin.H{
				"auth": []string{
					"POST /auth/register - Register new user",
					"POST /auth/login - Login user",
					"GET /auth/me - Get current user (protected)",
				},
				"habits": []string{
					"POST /habits - Create habit (User only)",
					"GET /habits - Get my habits",
					"GET /habits/user/:user_id - Get user habits (Mentor/Admin/Manager)",
				},
				"reflections": []string{
					"POST /reflections - Create reflection (User only)",
					"GET /reflections - Get my reflections",
					"GET /reflections/user/:user_id - Get user reflections (Mentor/Admin/Manager)",
				},
				"mentor_notes": []string{
					"POST /mentor-notes - Create mentor note (Mentor only)",
					"GET /mentor-notes/my-notes - Get my mentor notes (User)",
					"GET /mentor-notes/user/:user_id - Get user mentor notes (Mentor/Admin/Manager)",
				},
				"insights": []string{
					"POST /insights/generate - Generate AI insight (User only)",
					"GET /insights - Get my insights",
				},
				"users": []string{
					"GET /users - Get all users (Admin/Manager)",
					"GET /users/:user_id - Get user detail (Admin/Mentor/Manager)",
					"DELETE /users/:user_id - Delete user (Admin only)",
				},
			},
		})
	})

	// Auth routes (public)
	auth := r.Group("/auth")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", handlers.Login)
		auth.GET("/me", middleware.AuthMiddleware(), handlers.GetMe)
	}

	// Protected routes
	api := r.Group("/")
	api.Use(middleware.AuthMiddleware())
	{
		// Habits
		habits := api.Group("/habits")
		{
			habits.POST("", middleware.RequireRole(models.RoleUser), handlers.CreateHabit)
			habits.GET("", handlers.GetMyHabits)
			habits.GET("/user/:user_id", middleware.RequireRole(models.RoleMentor, models.RoleAdmin, models.RoleManager), handlers.GetUserHabits)
		}

		// Reflections
		reflections := api.Group("/reflections")
		{
			reflections.POST("", middleware.RequireRole(models.RoleUser), handlers.CreateReflection)
			reflections.GET("", handlers.GetMyReflections)
			reflections.GET("/user/:user_id", middleware.RequireRole(models.RoleMentor, models.RoleAdmin, models.RoleManager), handlers.GetUserReflections)
		}

		// Mentor Notes
		mentorNotes := api.Group("/mentor-notes")
		{
			mentorNotes.POST("", middleware.RequireRole(models.RoleMentor), handlers.CreateMentorNote)
			mentorNotes.GET("/my-notes", middleware.RequireRole(models.RoleUser), handlers.GetMyMentorNotes)
			mentorNotes.GET("/user/:user_id", middleware.RequireRole(models.RoleMentor, models.RoleAdmin, models.RoleManager), handlers.GetUserMentorNotes)
		}

		// Insights
		insights := api.Group("/insights")
		{
			insights.POST("/generate", middleware.RequireRole(models.RoleUser), handlers.GenerateInsight)
			insights.GET("", handlers.GetMyInsights)
		}

		// Users
		users := api.Group("/users")
		{
			users.GET("", middleware.RequireRole(models.RoleAdmin, models.RoleManager), handlers.GetAllUsers)
			users.GET("/:user_id", middleware.RequireRole(models.RoleAdmin, models.RoleMentor, models.RoleManager), handlers.GetUser)
			users.DELETE("/:user_id", middleware.RequireRole(models.RoleAdmin), handlers.DeleteUser)
		}
	}
}
