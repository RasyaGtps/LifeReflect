# LifeReflect Mobile App

Frontend mobile application untuk LifeReflect - Smart Life App yang membantu pengguna membangun kebiasaan hidup sehat dan kesadaran diri.

## 🎨 Design System

### Color Palette
- **Primary**: `#2FA4A9` (Teal / Soft Green)
- **Secondary**: `#5B8DEF` (Soft Blue)
- **Background**: `#F5F7FA` (Light Gray / Soft White)
- **Text**: `#2E2E2E` (Dark Gray)

### Design Principles
- Minimalis & tenang
- Banyak white space
- Fokus pada kenyamanan mata
- Reflektif & etis
- Tidak padat

### Icons
- Menggunakan `@expo/vector-icons` (Ionicons)
- Style: Outline / line icons
- Sederhana dan konsisten

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+
- npm atau yarn
- Expo CLI
- Expo Go app (untuk testing di device)

### Installation

1. **Navigate to frontend**
```bash
cd frontend
```

2. **Install Dependencies**
```bash
npm install
```

3. **Start Development Server**
```bash
npm start
```

4. **Run on Device/Emulator**
```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

## 📱 Screens

### Home Screen (Beranda)
Menampilkan:
- **Header**: Judul app + ikon profil
- **Daily Summary Card**: Ringkasan tidur, aktivitas, screen time, mood
- **Progress Kebiasaan**: Progress bar untuk habit tracking
- **Insight Harian**: Insight berbasis logika sederhana
- **Quick Action Button**: Tombol untuk catat aktivitas

## 🛠 Tech Stack

- **Framework**: React Native + Expo
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Navigation**: Expo Router
- **Icons**: Ionicons (@expo/vector-icons)
- **Language**: TypeScript

## 📂 Project Structure

```
frontend/
├── app/
│   ├── (tabs)/
│   │   └── index.tsx        # Home Screen
│   └── _layout.tsx
├── components/
│   └── ui/                  # Reusable UI components
├── constants/
│   └── theme.ts             # Theme configuration
├── assets/
│   └── images/
├── global.css               # Global Tailwind styles
├── tailwind.config.js       # Tailwind configuration
├── metro.config.js          # Metro bundler config
└── package.json
```

## 🎯 Features

### Implemented
✅ Home Screen dengan Daily Summary
✅ Progress Kebiasaan dengan progress bars
✅ Insight Harian card
✅ Quick Action button
✅ NativeWind styling
✅ Ionicons integration

### Coming Soon
- [ ] Authentication screens
- [ ] Habit tracking input
- [ ] Reflection journal
- [ ] Profile screen
- [ ] Settings
- [ ] API integration dengan backend

## 🎨 Component Examples

### Daily Summary Item
```tsx
<View className="flex-row items-center">
  <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mr-4">
    <Ionicons name="moon-outline" size={24} color="#2FA4A9" />
  </View>
  <View className="flex-1">
    <Text className="text-sm text-gray-500">Tidur</Text>
    <Text className="text-lg font-semibold text-text">7.5 jam</Text>
  </View>
</View>
```

### Progress Bar
```tsx
<View className="h-2 bg-gray-200 rounded-full overflow-hidden">
  <View className="h-full bg-primary rounded-full" style={{ width: '85%' }} />
</View>
```

## 🔧 Configuration

### Tailwind Config
Colors sudah dikonfigurasi di `tailwind.config.js`:
```js
colors: {
  primary: '#2FA4A9',
  secondary: '#5B8DEF',
  background: '#F5F7FA',
  text: '#2E2E2E',
}
```

### Metro Config
NativeWind sudah terintegrasi dengan Metro bundler.

## 📱 Testing

### On Physical Device
1. Install Expo Go dari Play Store / App Store
2. Scan QR code dari terminal
3. App akan load di device

### On Emulator
```bash
# Android
npm run android

# iOS (Mac only)
npm run ios
```

## 🌟 Best Practices

- Gunakan Tailwind classes untuk styling
- Komponen reusable di folder `components/`
- Konsisten dengan design system
- White space yang cukup
- Accessibility-friendly

## 🔗 Integration dengan Backend

Backend API: `http://localhost:8000`

Endpoints yang akan digunakan:
- `POST /auth/login` - Login
- `POST /auth/register` - Register
- `GET /habits` - Get habits
- `POST /habits` - Create habit
- `GET /reflections` - Get reflections
- `POST /insights/generate` - Generate insight

## 📝 Notes

- Design fokus pada kesederhanaan dan refleksi
- Cocok untuk laporan akademik dan presentasi
- Target user: Remaja akhir - dewasa muda
- Etis dan bertanggung jawab

## 🚀 Next Steps

1. Install dependencies: `npm install`
2. Start dev server: `npm start`
3. Test di Expo Go
4. Develop fitur authentication
5. Integrate dengan backend API
