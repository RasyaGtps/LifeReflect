package handlers

import (
	"fmt"
	"lifereflect/database"
	"lifereflect/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// GenerateInsight godoc
// @Summary Generate AI insight
// @Description Generate AI-based insight from user habits (User only)
// @Tags Insights
// @Produce json
// @Security BearerAuth
// @Success 201 {object} models.Insight
// @Router /insights/generate [post]
func GenerateInsight(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	// Get habits from last 7 days
	lastWeek := time.Now().AddDate(0, 0, -7)
	var habits []models.Habit
	database.DB.Where("user_id = ? AND date >= ?", currentUser.ID, lastWeek).Find(&habits)

	summary := generateSimpleInsight(habits)

	insight := models.Insight{
		UserID:      currentUser.ID,
		Summary:     summary,
		GeneratedAt: time.Now(),
	}

	if err := database.DB.Create(&insight).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate insight"})
		return
	}

	c.JSON(http.StatusCreated, insight)
}

func generateSimpleInsight(habits []models.Habit) string {
	if len(habits) == 0 {
		return "Mulai catat kebiasaan harianmu untuk mendapatkan insight!"
	}

	var totalSleep, totalActivity, totalScreen float64
	var sleepCount, activityCount, screenCount int

	for _, h := range habits {
		if h.SleepHours != nil {
			totalSleep += *h.SleepHours
			sleepCount++
		}
		if h.ActivityMinutes != nil {
			totalActivity += float64(*h.ActivityMinutes)
			activityCount++
		}
		if h.ScreenTimeMinutes != nil {
			totalScreen += float64(*h.ScreenTimeMinutes)
			screenCount++
		}
	}

	insights := []string{}

	if sleepCount > 0 {
		avgSleep := totalSleep / float64(sleepCount)
		if avgSleep < 7 {
			insights = append(insights, fmt.Sprintf("Tidur rata-rata %.1f jam/hari. Coba tingkatkan ke 7-8 jam.", avgSleep))
		}
	}

	if activityCount > 0 {
		avgActivity := totalActivity / float64(activityCount)
		if avgActivity < 30 {
			insights = append(insights, fmt.Sprintf("Aktivitas fisik %.0f menit/hari. Target minimal 30 menit.", avgActivity))
		}
	}

	if screenCount > 0 {
		avgScreen := totalScreen / float64(screenCount)
		if avgScreen > 180 {
			insights = append(insights, fmt.Sprintf("Screen time %.0f menit/hari. Pertimbangkan untuk mengurangi.", avgScreen))
		}
	}

	if len(insights) == 0 {
		return "Kebiasaanmu sudah cukup baik! Pertahankan konsistensi."
	}

	result := ""
	for i, insight := range insights {
		if i > 0 {
			result += " "
		}
		result += insight
	}
	return result
}

// GetMyInsights godoc
// @Summary Get my insights
// @Description Get AI insights for current user
// @Tags Insights
// @Produce json
// @Security BearerAuth
// @Success 200 {array} models.Insight
// @Router /insights [get]
func GetMyInsights(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var insights []models.Insight
	if err := database.DB.Where("user_id = ?", currentUser.ID).
		Order("generated_at DESC").
		Find(&insights).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch insights"})
		return
	}

	c.JSON(http.StatusOK, insights)
}
