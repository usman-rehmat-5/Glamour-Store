/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:   { DEFAULT: '#B5636A', light: '#D4888F', dark: '#8C4A50' },
        secondary: { DEFAULT: '#F5E6D3', dark: '#E8D0B5' },
        accent:    '#2C1A1D',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body:    ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
