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

type HabitRequest struct {
	Date              string   `json:"date" binding:"required"`
	SleepHours        *float64 `json:"sleep_hours"`
	ActivityMinutes   *int     `json:"activity_minutes"`
	ScreenTimeMinutes *int     `json:"screen_time_minutes"`
}

// CreateHabit godoc
// @Summary Create habit entry
// @Description Create a new habit entry or update existing one for the same day (User only)
// @Tags Habits
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body HabitRequest true "Habit Request"
// @Success 201 {object} models.Habit
// @Failure 400 {object} map[string]interface{}
// @Router /habits [post]
func CreateHabit(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var req HabitRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	// Check if habit already exists for this date
	var existingHabit models.Habit
	result := database.DB.Where("user_id = ? AND DATE(date) = DATE(?)", currentUser.ID, date).First(&existingHabit)

	if result.Error == nil {
		// Update existing habit - only update non-nil fields
		if req.SleepHours != nil {
			existingHabit.SleepHours = req.SleepHours
		}
		if req.ActivityMinutes != nil {
			existingHabit.ActivityMinutes = req.ActivityMinutes
		}
		if req.ScreenTimeMinutes != nil {
			existingHabit.ScreenTimeMinutes = req.ScreenTimeMinutes
		}

		if err := database.DB.Save(&existingHabit).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update habit"})
			return
		}

		c.JSON(http.StatusOK, existingHabit)
		return
	} else if !errors.Is(result.Error, gorm.ErrRecordNotFound) {
		// If error is not "record not found", return error
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}

	// Create new habit
	habit := models.Habit{
		UserID:            currentUser.ID,
		Date:              date,
		SleepHours:        req.SleepHours,
		ActivityMinutes:   req.ActivityMinutes,
		ScreenTimeMinutes: req.ScreenTimeMinutes,
	}

	if err := database.DB.Create(&habit).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create habit"})
		return
	}

	c.JSON(http.StatusCreated, habit)
}

// GetMyHabits godoc
// @Summary Get my habits
// @Description Get habits for current user
// @Tags Habits
// @Produce json
// @Security BearerAuth
// @Success 200 {array} models.Habit
// @Router /habits [get]
func GetMyHabits(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var habits []models.Habit
	query := database.DB

	if currentUser.Role == models.RoleUser {
		query = query.Where("user_id = ?", currentUser.ID)
	}

	if err := query.Order("date DESC").Find(&habits).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch habits"})
		return
	}

	c.JSON(http.StatusOK, habits)
}

// GetUserHabits godoc
// @Summary Get user habits
// @Description Get habits for specific user (Mentor/Admin/Manager only)
// @Tags Habits
// @Produce json
// @Security BearerAuth
// @Param user_id path int true "User ID"
// @Success 200 {array} models.Habit
// @Router /habits/user/{user_id} [get]
func GetUserHabits(c *gin.Context) {
	userID := c.Param("user_id")

	var habits []models.Habit
	if err := database.DB.Where("user_id = ?", userID).Order("date DESC").Find(&habits).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch habits"})
		return
	}

	c.JSON(http.StatusOK, habits)
}
