import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FFFAF2",
          100: "#FBF5ED",
          200: "#F5EFE0",
          300: "#E8DCC9",
        },
        caramel: {
          DEFAULT: "#B8763A",
          light: "#D4936B",
          dark: "#8C5826",
        },
        chocolate: {
          DEFAULT: "#3A2418",
          light: "#6B3E1F",
          dark: "#1F120A",
        },
        coral: {
          DEFAULT: "#E07856",
          light: "#EDA086",
          dark: "#B85C3D",
        },
        muted: "#88574E",
        success: "#2E7D5B",
        danger: "#A32D2D",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(58, 36, 24, 0.06)",
        card: "0 1px 3px rgba(58, 36, 24, 0.08)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
