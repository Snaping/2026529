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
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#1a365d",
          700: "#0c4a6e",
          800: "#082f49",
          900: "#0c1929",
        },
        vegetation: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#2d5a27",
          700: "#166534",
          800: "#14532d",
          900: "#052e16",
        },
        climate: {
          equatorial: "#166534",
          savanna: "#84cc16",
          desert: "#fbbf24",
          mediterranean: "#22c55e",
          temperate: "#0ea5e9",
          taiga: "#6366f1",
          tundra: "#a5f3fc",
          polar: "#f0f9ff",
        },
      },
      fontFamily: {
        serif: ["'Noto Serif SC'", "serif"],
        sans: ["'Noto Sans SC'", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(14, 165, 233, 0.5)" },
          "100%": { boxShadow: "0 0 20px rgba(14, 165, 233, 0.8)" },
        },
      },
    },
  },
  plugins: [],
};
