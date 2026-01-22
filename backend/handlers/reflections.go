package handlers

import (
	"errors"
	"lifereflect/database"
	"lifereflect/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type ReflectionRequest struct {
	Date  string  `json:"date" binding:"required"`
	Mood  *string `json:"mood"`
	Notes *string `json:"notes"`
}

func CreateReflection(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var req ReflectionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	// Check if reflection already exists for this date
	var existingReflection models.Reflection
	result := database.DB.Where("user_id = ? AND DATE(date) = DATE(?)", currentUser.ID, date).First(&existingReflection)

	if result.Error == nil {
		// Update existing reflection
		if req.Mood != nil {
			existingReflection.Mood = req.Mood
		}
		if req.Notes != nil {
			existingReflection.Notes = req.Notes
		}

		if err := database.DB.Save(&existingReflection).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update reflection"})
			return
		}

		c.JSON(http.StatusOK, existingReflection)
		return
	} else if !errors.Is(result.Error, gorm.ErrRecordNotFound) {
		// If error is not "record not found", return error
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}

	// Create new reflection
	reflection := models.Reflection{
		UserID: currentUser.ID,
		Date:   date,
		Mood:   req.Mood,
		Notes:  req.Notes,
	}

	if err := database.DB.Create(&reflection).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create reflection"})
		return
	}

	c.JSON(http.StatusCreated, reflection)
}

func GetMyReflections(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var reflections []models.Reflection
	query := database.DB

	if currentUser.Role == models.RoleUser {
		query = query.Where("user_id = ?", currentUser.ID)
	}

	if err := query.Order("date DESC").Find(&reflections).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reflections"})
		return
	}

	c.JSON(http.StatusOK, reflections)
}

// GetUserReflections godoc
// @Summary Get user reflections
// @Description Get reflections for specific user (Mentor/Admin/Manager only)
// @Tags Reflections
// @Produce json
// @Security BearerAuth
// @Param user_id path int true "User ID"
// @Success 200 {array} models.Reflection
// @Router /reflections/user/{user_id} [get]
func GetUserReflections(c *gin.Context) {
	userID := c.Param("user_id")

	var reflections []models.Reflection
	if err := database.DB.Where("user_id = ?", userID).Order("date DESC").Find(&reflections).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reflections"})
		return
	}

	c.JSON(http.StatusOK, reflections)
}
