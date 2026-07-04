/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f3ff',
          100: '#eedeff',
          200: '#ddd6fe',
          300: '#c7d2fe',
          400: '#818cf8',
          500: '#6366f1', // Indigo
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          accent: '#a855f7', // Violet
          highlight: '#ec4899', // Pink
        },
        panel: {
          light: '#ffffff',
          dark: '#0f172a', // Slate-900
          card: '#1e293b', // Slate-800
          border: '#334155', // Slate-700
          hover: '#475569', // Slate-600
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
