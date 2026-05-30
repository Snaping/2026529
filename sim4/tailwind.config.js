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
        'bg-deep': '#0F172A',
        'bg-card': 'rgba(30, 41, 59, 0.7)',
        'accent-cyan': '#06B6D4',
        'accent-orange': '#F97316',
        'accent-green': '#10B981',
        'accent-purple': '#8B5CF6',
        'rod-crank': '#06B6D4',
        'rod-coupler': '#10B981',
        'rod-rocker': '#8B5CF6',
        'rod-frame': '#64748B',
        'trace-line': '#F97316',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
