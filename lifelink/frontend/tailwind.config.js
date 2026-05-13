/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50: '#eef7ff', 100: '#d9ecff', 200: '#bcdeff', 300: '#8ecaff', 400: '#59acff', 500: '#338bff', 600: '#1a6af5', 700: '#1355e1', 800: '#1646b6', 900: '#183d8f', 950: '#132757' },
        accent: { 50: '#fef2f2', 100: '#ffe1e1', 200: '#ffc8c8', 300: '#ffa2a2', 400: '#ff6b6b', 500: '#f83b3b', 600: '#e51d1d', 700: '#c11414', 800: '#a01414', 900: '#841818' },
        success: { 500: '#22c55e', 600: '#16a34a' },
        medical: { 50: '#f0fdfa', 100: '#ccfbf1', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e' },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
