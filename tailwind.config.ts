import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ritual: {
          void: "#0a0b0f",
          deep: "#12141c",
          surface: "#1a1d28",
          border: "#2a2f3f",
          mist: "#8b92a8",
          ember: "#c45c26",
          gold: "#d4a574",
          bone: "#e8dcc8",
          accent: "#7c3aed",
          glow: "#a78bfa",
        },
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        ritual: "0 0 40px rgba(124, 58, 237, 0.15)",
        ember: "0 0 30px rgba(196, 92, 38, 0.2)",
        "neon-sm": "0 0 0 1px rgba(139, 92, 246, 0.25), 0 0 24px rgba(124, 58, 237, 0.12)",
        "neon-cyan": "0 0 0 1px rgba(34, 211, 238, 0.2), 0 0 20px rgba(34, 211, 238, 0.08)",
      },
      keyframes: {
        "ambient-drift": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(4%, 6%) scale(1.06)" },
        },
        "ambient-drift-slow": {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(-5%, -4%) scale(1.04)" },
        },
        "ritual-shimmer": {
          "0%": { backgroundPosition: "180% center" },
          "100%": { backgroundPosition: "-180% center" },
        },
        "ritual-glow-pulse": {
          "0%, 100%": {
            filter:
              "drop-shadow(0 0 6px rgba(139, 92, 246, 0.45)) drop-shadow(0 0 14px rgba(124, 58, 237, 0.2))",
          },
          "50%": {
            filter:
              "drop-shadow(0 0 10px rgba(167, 139, 250, 0.75)) drop-shadow(0 0 22px rgba(34, 211, 238, 0.12))",
          },
        },
        "silver-glow-pulse": {
          "0%, 100%": {
            filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.12))",
          },
          "50%": {
            filter:
              "drop-shadow(0 0 12px rgba(255, 255, 255, 0.28)) drop-shadow(0 0 22px rgba(124, 58, 237, 0.1))",
          },
        },
        "grid-drift": {
          "0%, 100%": { transform: "translate(0, 0)" },
          "50%": { transform: "translate(10px, 6px)" },
        },
        "preloader-bar": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(350%)" },
        },
      },
      animation: {
        "ambient-drift": "ambient-drift 40s ease-in-out infinite alternate",
        "ambient-drift-slow": "ambient-drift-slow 56s ease-in-out infinite alternate",
        "ritual-shimmer": "ritual-shimmer 4.2s ease-in-out infinite",
        "ritual-glow-pulse": "ritual-glow-pulse 3.4s ease-in-out infinite",
        "silver-glow-pulse": "silver-glow-pulse 3.8s ease-in-out infinite",
        "grid-drift": "grid-drift 48s ease-in-out infinite alternate",
        "preloader-bar": "preloader-bar 1.35s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
