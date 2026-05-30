/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
      colors: {
        deep: {
          900: '#0a1628',
          800: '#0d1f35',
          700: '#1a2a40',
          600: '#243a55',
        },
        cyan: {
          accent: '#00E5CC',
        },
        orange: {
          accent: '#FF6B35',
        },
        gold: {
          accent: '#FFD700',
        },
      },
    },
  },
  plugins: [],
};
