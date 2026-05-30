/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          dark: '#0a0a1a',
          deeper: '#050510',
          purple: '#1a0a2e',
        },
        supernova: {
          core: '#00d4ff',
          shockwave: '#ff6b35',
          ejecta: '#ffaa00',
          remnant: '#9d4edd',
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        source: ['Source Sans Pro', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00d4ff, 0 0 10px #00d4ff' },
          '100%': { boxShadow: '0 0 20px #00d4ff, 0 0 30px #00d4ff' },
        }
      }
    },
  },
  plugins: [],
}
