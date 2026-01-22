package models

import (
	"time"

	"gorm.io/gorm"
)

type UserRole string

const (
	RoleUser    UserRole = "user"
	RoleAdmin   UserRole = "admin"
	RoleMentor  UserRole = "mentor"
	RoleManager UserRole = "manager"
)

type User struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	Name      string         `gorm:"not null" json:"name"`
	Email     string         `gorm:"uniqueIndex;not null" json:"email"`
	Password  string         `gorm:"not null" json:"-"`
	Role      UserRole       `gorm:"type:varchar(20);default:'user'" json:"role"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	Habits      []Habit      `gorm:"foreignKey:UserID" json:"habits,omitempty"`
	Reflections []Reflection `gorm:"foreignKey:UserID" json:"reflections,omitempty"`
	Insights    []Insight    `gorm:"foreignKey:UserID" json:"insights,omitempty"`
}

type Habit struct {
	ID                 uint      `gorm:"primaryKey" json:"id"`
	UserID             uint      `gorm:"not null;index" json:"user_id"`
	Date               time.Time `gorm:"type:date;not null" json:"date"`
	SleepHours         *float64  `json:"sleep_hours,omitempty"`
	ActivityMinutes    *int      `json:"activity_minutes,omitempty"`
	ScreenTimeMinutes  *int      `json:"screen_time_minutes,omitempty"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`
}

type Reflection struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"not null;index" json:"user_id"`
	Date      time.Time `gorm:"type:date;not null" json:"date"`
	Mood      *string   `json:"mood,omitempty"`
	Notes     *string   `gorm:"type:text" json:"notes,omitempty"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type MentorNote struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	MentorID  uint      `gorm:"not null;index" json:"mentor_id"`
	UserID    uint      `gorm:"not null;index" json:"user_id"`
	Note      string    `gorm:"type:text;not null" json:"note"`
	Date      time.Time `gorm:"type:date;not null" json:"date"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Mentor User `gorm:"foreignKey:MentorID" json:"mentor,omitempty"`
	User   User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

type Insight struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	UserID      uint      `gorm:"not null;index" json:"user_id"`
	Summary     string    `gorm:"type:text;not null" json:"summary"`
	GeneratedAt time.Time `json:"generated_at"`
	CreatedAt   time.Time `json:"created_at"`
}

type SystemLog struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Activity  string    `gorm:"not null" json:"activity"`
	Role      *string   `json:"role,omitempty"`
	UserID    *uint     `json:"user_id,omitempty"`
	Timestamp time.Time `json:"timestamp"`
}
