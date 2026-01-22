# LifeReflect Backend API (Golang)

Backend API untuk aplikasi LifeReflect - Smart Life App yang membantu pengguna membangun kebiasaan hidup sehat dan refleksi diri berbasis data serta pendampingan.

## 🎯 Fitur Utama

- **Autentikasi & Otorisasi**: JWT-based authentication dengan 4 role (User, Admin, Mentor, Manager)
- **Manajemen Kebiasaan**: Tracking tidur, aktivitas fisik, screen time
- **Refleksi Harian**: Catatan mood dan refleksi pribadi
- **Sistem Pendampingan**: Mentor dapat memberi catatan dan arahan
- **AI Insight**: Analisis sederhana pola kebiasaan (rule-based)
- **Kontrol Sistem**: Monitoring dan governance oleh Manager

## 👥 Role & Hak Akses

### 1. User
- Register & login
- Input habit harian (tidur, aktivitas, screen time, emosi)
- Menulis refleksi harian
- Melihat progres & insight pribadi

### 2. Admin
- Mengelola akun user & mentor
- Monitoring data sistem
- Menjaga stabilitas & keamanan

### 3. Mentor
- Melihat data kebiasaan & refleksi user yang dibimbing
- Memberi catatan dan evaluasi
- Tidak bisa mengubah data user

### 4. Manager
- Mengawasi operasional sistem
- Monitoring penggunaan fitur
- Governance & kebijakan sistem

## 🚀 Setup & Installation

### Prerequisites
- Go 1.21+
- PostgreSQL 13+

### Installation Steps

1. **Navigate to backend**
```bash
cd backend
```

2. **Install Dependencies**
```bash
go mod download
```

3. **Setup Database**
Install PostgreSQL dan buat database:
```sql
CREATE DATABASE lifereflect;
```

4. **Configure Environment**
```bash
copy .env.example .env
```

Edit `.env`:
```env
DATABASE_URL=postgres://postgres:your_password@localhost:5432/lifereflect?sslmode=disable
JWT_SECRET=your-secret-key-change-in-production
PORT=8000
```

5. **Run Server**
```bash
go run main.go
```

Atau build dulu:
```bash
go build -o lifereflect.exe
./lifereflect.exe
```

Server akan berjalan di: `http://localhost:8000`

## 📚 API Endpoints

### Authentication
- `POST /auth/register` - Register user baru
- `POST /auth/login` - Login & dapatkan token
- `GET /auth/me` - Get current user info (protected)

### Habits
- `POST /habits` - Create habit entry (User only)
- `GET /habits` - Get my habits (User) / all habits (Admin/Manager)
- `GET /habits/user/:user_id` - Get user habits (Mentor/Admin/Manager)

### Reflections
- `POST /reflections` - Create reflection (User only)
- `GET /reflections` - Get my reflections (User) / all (Admin/Manager)
- `GET /reflections/user/:user_id` - Get user reflections (Mentor/Admin/Manager)

### Mentor Notes
- `POST /mentor-notes` - Create mentor note (Mentor only)
- `GET /mentor-notes/my-notes` - Get my mentor notes (User)
- `GET /mentor-notes/user/:user_id` - Get user's mentor notes (Mentor/Admin/Manager)

### Insights
- `POST /insights/generate` - Generate AI insight (User only)
- `GET /insights` - Get my insights

### Users
- `GET /users` - Get all users (Admin/Manager)
- `GET /users/:user_id` - Get user detail (Admin/Mentor/Manager)
- `DELETE /users/:user_id` - Delete user (Admin only)

## 🧪 Testing dengan Postman

### 1. Register User
```json
POST http://localhost:8000/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

### 2. Login
```json
POST http://localhost:8000/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### 3. Create Habit (dengan token)
```json
POST http://localhost:8000/habits
Authorization: Bearer {your_token}
Content-Type: application/json

{
  "date": "2026-01-20",
  "sleep_hours": 7.5,
  "activity_minutes": 45,
  "screen_time_minutes": 120
}
```

## 🗄 Database Schema

### users
- id, name, email, password, role, created_at, updated_at

### habits
- id, user_id, date, sleep_hours, activity_minutes, screen_time_minutes, created_at, updated_at

### reflections
- id, user_id, date, mood, notes, created_at, updated_at

### mentor_notes
- id, mentor_id, user_id, note, date, created_at, updated_at

### insights
- id, user_id, summary, generated_at, created_at

### system_logs
- id, activity, role, user_id, timestamp

## 🤖 AI Insight (Konseptual)

AI menggunakan rule-based analysis sederhana:
- Analisis rata-rata tidur 7 hari terakhir
- Evaluasi aktivitas fisik
- Monitoring screen time
- Memberikan rekomendasi berdasarkan threshold

**Prinsip**: AI hanya memberi insight, keputusan tetap di tangan user & mentor.

## 🔒 Security

- Password di-hash dengan bcrypt
- JWT token untuk autentikasi
- Role-based access control (RBAC)
- CORS protection
- Input validation dengan Gin binding

## 📦 Tech Stack

- **Framework**: Gin (HTTP web framework)
- **ORM**: GORM (Go ORM)
- **Database**: PostgreSQL
- **Auth**: JWT (golang-jwt)
- **Password**: bcrypt
- **Config**: godotenv

## 🌟 Project Structure

```
backend/
├── main.go              # Entry point
├── go.mod               # Dependencies
├── .env.example         # Environment template
├── config/
│   └── config.go        # Configuration loader
├── database/
│   └── database.go      # Database connection & migration
├── models/
│   └── user.go          # Database models
├── handlers/
│   ├── auth.go          # Authentication handlers
│   ├── habits.go        # Habit handlers
│   ├── reflections.go   # Reflection handlers
│   ├── mentor_notes.go  # Mentor note handlers
│   ├── insights.go      # Insight handlers
│   └── users.go         # User management handlers
├── middleware/
│   └── auth.go          # JWT & RBAC middleware
└── routes/
    └── routes.go        # Route definitions
```

## 🚀 Next Steps

1. Setup PostgreSQL database
2. Configure `.env` file
3. Run `go mod download`
4. Run `go run main.go`
5. Test API dengan Postman
6. Integrate dengan frontend
