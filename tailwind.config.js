/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        corail: {
          50: '#fff1ee',
          100: '#ffe1da',
          200: '#ffc3b5',
          300: '#ff9c85',
          400: '#ff7a5c',
          500: '#f65a3a',
          600: '#dc3f21',
          700: '#b7301a',
          800: '#8f2616',
          900: '#6e1e13',
        },
      },
    },
  },
  plugins: [],
}
