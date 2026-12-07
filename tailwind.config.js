/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0F1B3B',
          50:  '#E8EBF2',
          100: '#C5CDE0',
          200: '#9EAECE',
          300: '#778FBB',
          400: '#5070A9',
          500: '#2E4E8A',
          600: '#1F3870',
          700: '#162B5A',
          800: '#0F1B3B',
          900: '#060D1E',
        },
        surface: '#F4F6F8',
      },
      minHeight: {
        'dvh': '100dvh',
      },
    },
  },
  plugins: [],
}
