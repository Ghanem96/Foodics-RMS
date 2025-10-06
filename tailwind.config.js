/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f0ff',
          100: '#ede5ff',
          200: '#ddd0ff',
          300: '#c4adff',
          400: '#a880ff',
          500: '#8c52ff',
          600: '#7a2dff',
          700: '#6b1aeb',
          800: '#5916c5',
          900: '#440099',
          950: '#2d0066',
        },
      },
    },
  },
  plugins: [],
}

