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
        orbitron: ["Orbitron", "sans-serif"],
        exo: ["Exo 2", "sans-serif"],
      },
      colors: {
        cosmos: {
          bg: "#0a0a1a",
          deep: "#1a1a3e",
          panel: "rgba(15, 15, 40, 0.85)",
          border: "rgba(0, 212, 255, 0.15)",
        },
        particle: {
          cyan: "#00d4ff",
          magenta: "#ff006e",
          orange: "#ff6b35",
          green: "#00ff88",
        },
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        glow: {
          "0%": { boxShadow: "0 0 5px rgba(0,212,255,0.2), 0 0 10px rgba(0,212,255,0.1)" },
          "100%": { boxShadow: "0 0 10px rgba(0,212,255,0.4), 0 0 20px rgba(0,212,255,0.2)" },
        },
      },
    },
  },
  plugins: [],
};
