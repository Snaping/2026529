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
        mech: {
          bg: '#1a1a2e',
          dark: '#16213e',
          blue: '#0f3460',
          orange: '#e94560',
          silver: '#c4c4c4',
          grid: '#2a2a4a',
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        noto: ['Noto Sans SC', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
