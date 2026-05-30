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
        bg: '#0a0e1a',
        surface: '#111827',
        'surface-light': '#1e293b',
        border: '#1e3a5f',
        isothermal: '#06b6d4',
        adiabatic: '#f59e0b',
        'hot-source': '#ef4444',
        'cold-source': '#3b82f6',
        'work-color': '#22c55e',
        accent: '#06b6d4',
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        body: ['Noto Sans SC', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'flow-right': 'flow-right 1.5s ease-in-out infinite',
        'flow-left': 'flow-left 1.5s ease-in-out infinite',
        'float-up': 'float-up 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 8px 2px rgba(6,182,212,0.4)' },
          '50%': { boxShadow: '0 0 20px 6px rgba(6,182,212,0.8)' },
        },
        'flow-right': {
          '0%': { transform: 'translateX(-8px)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'translateX(8px)', opacity: '0' },
        },
        'flow-left': {
          '0%': { transform: 'translateX(8px)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'translateX(-8px)', opacity: '0' },
        },
        'float-up': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
