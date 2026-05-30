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
        'quantum-bg': '#0a0a1a',
        'quantum-blue': '#00d4ff',
        'quantum-purple': '#a855f7',
        'quantum-red': '#ff4444',
        'quantum-green': '#22c55e',
        'quantum-yellow': '#fbbf24',
        'quantum-dark': '#0f0f2e',
        'quantum-panel': 'rgba(15, 15, 46, 0.85)',
        'quantum-border': 'rgba(0, 212, 255, 0.2)',
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'sans-serif'],
        'noto': ['"Noto Sans SC"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
