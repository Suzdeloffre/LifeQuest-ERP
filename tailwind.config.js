/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      fontFamily: {
        // Titres décoratifs (serif chaleureux) et corps de texte doux.
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Palette « cosy / vintage » inspirée des illustrations de référence.
        cream: '#f4ecd9', // fond papier principal
        paper: '#fbf6ea', // surfaces (cartes)
        ink: '#3c3528', // texte foncé chaud
        // Accent principal : terracotta / corail
        brand: {
          50: '#fbf1ea',
          100: '#f6ddcf',
          200: '#eebfa8',
          300: '#e39e7f',
          400: '#d97f5c',
          500: '#cf6442',
          600: '#bb4f30',
          700: '#9c3f28',
          800: '#7e3522',
          900: '#682d1f',
        },
        // Secondaire : vert sauge / olive
        sage: {
          50: '#f0f3ec',
          100: '#dde6d3',
          200: '#bccdab',
          300: '#9bb184',
          400: '#7f9670',
          500: '#647a59',
          600: '#506247',
          700: '#414e3a',
          800: '#363f31',
          900: '#2d342a',
        },
        // Touche mielleuse
        honey: {
          100: '#f8ead0',
          300: '#e9c47e',
          500: '#d9a441',
          600: '#bd8a2c',
        },
      },
    },
  },
  plugins: [],
}
