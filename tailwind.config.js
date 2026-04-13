/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Tarım teması — toprak & yeşil
        zeytun: {
          50:  '#f4f7ee',
          100: '#e5ecda',
          200: '#cddab8',
          300: '#aec28e',
          400: '#8ea866',
          500: '#6e8e47',
          600: '#547136',
          700: '#42582b',
          800: '#374826',
          900: '#2f3d22',
        },
        toprak: {
          50:  '#fdf6ee',
          100: '#fae9d3',
          200: '#f4d0a6',
          300: '#ecb06f',
          400: '#e38c3f',
          500: '#dc6f20',
          600: '#ce5717',
          700: '#ab4015',
          800: '#893419',
          900: '#6f2d18',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
