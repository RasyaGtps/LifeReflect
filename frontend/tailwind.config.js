/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2FA4A9',
          50: '#E6F7F8',
          100: '#CCF0F1',
          200: '#99E0E3',
          300: '#66D1D5',
          400: '#33C1C7',
          500: '#2FA4A9',
          600: '#268387',
          700: '#1C6265',
          800: '#134143',
          900: '#092021',
        },
        secondary: {
          DEFAULT: '#5B8DEF',
          50: '#EBF2FE',
          100: '#D7E5FD',
          200: '#AFCBFB',
          300: '#87B1F9',
          400: '#5F97F7',
          500: '#5B8DEF',
          600: '#4971BF',
          700: '#37558F',
          800: '#253960',
          900: '#121C30',
        },
        background: '#F5F7FA',
        text: '#2E2E2E',
      },
    },
  },
  plugins: [],
}
