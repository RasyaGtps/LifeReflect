package handlers

import (
	"lifereflect/database"
	"lifereflect/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

type MentorNoteRequest struct {
	UserID uint   `json:"user_id" binding:"required"`
	Note   string `json:"note" binding:"required"`
	Date   string `json:"date" binding:"required"`
}

// CreateMentorNote godoc
// @Summary Create mentor note
// @Description Create a mentor note for a user (Mentor only)
// @Tags Mentor Notes
// @Accept json
// @Produce json
// @Security BearerAuth
// @Param request body MentorNoteRequest true "Mentor Note Request"
// @Success 201 {object} models.MentorNote
// @Router /mentor-notes [post]
func CreateMentorNote(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var req MentorNoteRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	mentorNote := models.MentorNote{
		MentorID: currentUser.ID,
		UserID:   req.UserID,
		Note:     req.Note,
		Date:     date,
	}

	if err := database.DB.Create(&mentorNote).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create mentor note"})
		return
	}

	c.JSON(http.StatusCreated, mentorNote)
}

// GetMyMentorNotes godoc
// @Summary Get my mentor notes
// @Description Get mentor notes for current user (User only)
// @Tags Mentor Notes
// @Produce json
// @Security BearerAuth
// @Success 200 {array} models.MentorNote
// @Router /mentor-notes/my-notes [get]
func GetMyMentorNotes(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(models.User)

	var notes []models.MentorNote
	if err := database.DB.Where("user_id = ?", currentUser.ID).
		Preload("Mentor").
		Order("date DESC").
		Find(&notes).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch mentor notes"})
		return
	}

	c.JSON(http.StatusOK, notes)
}

// GetUserMentorNotes godoc
// @Summary Get user mentor notes
// @Description Get mentor notes for specific user (Mentor/Admin/Manager only)
// @Tags Mentor Notes
// @Produce json
// @Security BearerAuth
// @Param user_id path int true "User ID"
// @Success 200 {array} models.MentorNote
// @Router /mentor-notes/user/{user_id} [get]
func GetUserMentorNotes(c *gin.Context) {
	userID := c.Param("user_id")

	var notes []models.MentorNote
	if err := database.DB.Where("user_id = ?", userID).
		Preload("Mentor").
		Order("date DESC").
		Find(&notes).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch mentor notes"})
		return
	}

	c.JSON(http.StatusOK, notes)
}
