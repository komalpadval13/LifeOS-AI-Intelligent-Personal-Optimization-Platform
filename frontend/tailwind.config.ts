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
        background: "#090d16",
        foreground: "#f8fafc",
        cardBg: "rgba(13, 20, 35, 0.45)",
        glassBorder: "rgba(255, 255, 255, 0.08)",
        glassBorderHover: "rgba(255, 255, 255, 0.15)",
        accentCyan: "#06b6d4",
        accentViolet: "#8b5cf6",
        accentEmerald: "#10b981",
        accentRose: "#f43f5e",
        accentAmber: "#f59e0b",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
        "glass-inset": "inset 0 1px 1px 0 rgba(255, 255, 255, 0.05)",
        "accent-glow-cyan": "0 0 20px 2px rgba(6, 182, 212, 0.15)",
        "accent-glow-violet": "0 0 20px 2px rgba(139, 92, 246, 0.15)",
      },
      backdropBlur: {
        glass: "12px",
      }
    },
  },
  plugins: [],
};

export default config;
