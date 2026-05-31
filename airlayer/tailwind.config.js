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
        space: {
          900: "#0a0e27",
          800: "#1a1f4a",
          700: "#2d3561",
          600: "#3d4477",
        },
        tropo: {
          start: "#ff6b35",
          end: "#f7c59f",
        },
        strato: {
          start: "#48cae4",
          end: "#90e0ef",
        },
        meso: {
          start: "#7209b7",
          end: "#b5179e",
        },
        thermo: {
          start: "#ffbe0b",
          end: "#fb5607",
        },
        temp: {
          curve: "#06d6a0",
        },
      },
      fontFamily: {
        display: ["Orbitron", "sans-serif"],
        body: ["Poppins", "sans-serif"],
      },
      animation: {
        "float-slow": "float 8s ease-in-out infinite",
        "float-medium": "float 5s ease-in-out infinite",
        "float-fast": "float 3s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "aurora-flow": "auroraFlow 10s ease-in-out infinite",
        "meteor-fall": "meteorFall 3s linear infinite",
        "lightning-flash": "lightningFlash 4s ease-in-out infinite",
        "cloud-drift": "cloudDrift 20s linear infinite",
        "rain-fall": "rainFall 1s linear infinite",
        "plane-fly": "planeFly 15s linear infinite",
        "stagger-fade-in": "staggerFadeIn 0.6s ease-out forwards",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px currentColor, 0 0 10px currentColor" },
          "50%": { boxShadow: "0 0 20px currentColor, 0 0 30px currentColor" },
        },
        auroraFlow: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        meteorFall: {
          "0%": { transform: "translateX(0) translateY(0)", opacity: "1" },
          "100%": { transform: "translateX(-100px) translateY(200px)", opacity: "0" },
        },
        lightningFlash: {
          "0%, 90%, 100%": { opacity: "0" },
          "92%, 94%": { opacity: "1" },
          "93%": { opacity: "0" },
        },
        cloudDrift: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        rainFall: {
          "0%": { transform: "translateY(-20px)", opacity: "0" },
          "10%": { opacity: "1" },
          "100%": { transform: "translateY(60px)", opacity: "0" },
        },
        planeFly: {
          "0%": { transform: "translateX(-50px) translateY(0)" },
          "100%": { transform: "translateX(calc(100% + 50px)) translateY(-20px)" },
        },
        staggerFadeIn: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
