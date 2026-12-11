import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        deep: "#F5F5F5",
        background: {
          DEFAULT: "#FFFFFF",
          elevated: "#F5F5F5"
        },
        surface: {
          DEFAULT: "#F5F5F5",
          elevated: "#F5F5F5",
          subtle: "#E5E5E5"
        },
        card: {
          DEFAULT: "#FFFFFF",
          border: "rgba(0,0,0,0.12)"
        },
        foreground: {
          DEFAULT: "#0A0A0A",
          muted: "rgba(10,10,10,0.6)",
          subtle: "rgba(10,10,10,0.6)"
        },
        border: {
          DEFAULT: "rgba(0,0,0,0.12)",
          strong: "rgba(0,0,0,0.24)"
        },
        line: "rgba(0,0,0,0.12)",
        inverse: {
          DEFAULT: "#0A0A0A",
          foreground: "#FFFFFF"
        },
        black: "#0A0A0A",
        white: "#FFFFFF",
        transparent: "rgba(255,255,255,0)",
        accent: {
          DEFAULT: "#0A0A0A",
          light: "#0A0A0A",
          dark: "#000000",
          muted: "rgba(0,0,0,0.12)"
        },
        secondary: {
          DEFAULT: "#F5F5F5",
          light: "#595959",
          dark: "#E5E5E5",
          muted: "rgba(0,0,0,0.06)"
        }
      },
      fontFamily: {
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"]
      },
      maxWidth: {
        "8xl": "90rem"
      },
      boxShadow: {
        "accent-xs": "0 0 24px rgba(0,0,0,0.08)",
        "accent-sm": "0 0 40px rgba(0,0,0,0.12)",
        "accent-md": "0 0 64px rgba(0,0,0,0.16)",
        inset: "inset 0 1px 0 rgba(0,0,0,0.08)"
      },
      backgroundImage: {
        "headline-gradient":
          "linear-gradient(110deg, #000000 0%, #333333 55%, #666666 100%)",
        "border-gradient":
          "linear-gradient(135deg, rgba(0,0,0,0.18), rgba(0,0,0,0.1), rgba(0,0,0,0.04))",
        "surface-gradient":
          "linear-gradient(145deg, rgba(255,255,255,0.94), rgba(245,245,245,0.92))"
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" }
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.55" }
        }
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        "fade-in": "fade-in 700ms ease-out forwards",
        "soft-pulse": "soft-pulse 6s ease-in-out infinite"
      },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)"
      }
    }
  },
  plugins: []
};

export default config;
