/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        earth: {
          50: '#faf6f1',
          100: '#f0e6d6',
          200: '#e0ccb0',
          300: '#c9a97e',
          400: '#b08a56',
          500: '#966e3b',
          600: '#7a5730',
          700: '#5e4126',
          800: '#3d2a1a',
          900: '#1e1510',
          950: '#0f0a08',
        },
        amber: {
          350: '#d4a24e',
        },
        jade: {
          50: '#f0faf5',
          100: '#d1f0df',
          200: '#a3e0bf',
          300: '#6bc99a',
          400: '#3aad75',
          500: '#2d8f60',
          600: '#24734d',
          700: '#1c593b',
          800: '#14402a',
          900: '#0c281a',
          950: '#06140d',
        },
        mineral: {
          blue: '#4a8fa8',
          teal: '#2d9e8f',
          red: '#c45c3e',
          orange: '#d4763a',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'Noto Serif SC', 'serif'],
        serif: ['Noto Serif SC', 'Playfair Display', 'serif'],
        sans: ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-delay': 'float 6s ease-in-out 2s infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'sediment-fall': 'sedimentFall 4s ease-in infinite',
        'crystal-grow': 'crystalGrow 3s ease-out forwards',
        'magma-flow': 'magmaFlow 3s ease-in-out infinite alternate',
        'water-flow': 'waterFlow 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(212, 162, 78, 0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(212, 162, 78, 0.6), 0 0 40px rgba(212, 162, 78, 0.3)' },
        },
        sedimentFall: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '10%': { opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        crystalGrow: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        magmaFlow: {
          '0%': { transform: 'translateX(-10px) scaleY(1)' },
          '100%': { transform: 'translateX(10px) scaleY(1.1)' },
        },
        waterFlow: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
};
