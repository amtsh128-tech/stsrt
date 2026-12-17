import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1320px" },
    },
    extend: {
      colors: {
        midnight: "#101225",
        navy: "#171A32",
        slate: "#242840",
        violet: {
          DEFAULT: "#635BFF",
          soft: "#8075FF",
          glow: "#A78BFA",
        },
        cyan: { DEFAULT: "#35D6E8" },
        mint: { DEFAULT: "#65E6B4" },
        coral: { DEFAULT: "#FF7296" },
        amber: { DEFAULT: "#F5B85C" },
        cloud: "#F4F5FA",
        ink: "#17182B",
        /* semantic tokens driven by CSS variables */
        bg: "hsl(var(--bg) / <alpha-value>)",
        surface: "hsl(var(--surface) / <alpha-value>)",
        elevated: "hsl(var(--elevated) / <alpha-value>)",
        line: "hsl(var(--line) / <alpha-value>)",
        fg: "hsl(var(--fg) / <alpha-value>)",
        muted: "hsl(var(--muted) / <alpha-value>)",
        accent: "hsl(var(--accent) / <alpha-value>)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "Vazirmatn",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        display: ["Inter", "Vazirmatn", "ui-sans-serif", "system-ui", "sans-serif"],
        fa: ["Vazirmatn", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "28px",
        "5xl": "36px",
      },
      boxShadow: {
        glass: "0 12px 40px rgba(4, 6, 20, 0.28)",
        "glass-light": "0 12px 40px rgba(24, 27, 68, 0.08)",
        float: "0 24px 70px -20px rgba(0, 0, 0, 0.55)",
        glow: "0 0 0 1px rgba(128,117,255,0.35), 0 12px 40px -8px rgba(99,91,255,0.55)",
        "glow-cyan": "0 12px 40px -10px rgba(53,214,232,0.45)",
        inset: "inset 0 1px 0 0 rgba(255,255,255,0.08)",
      },
      backgroundImage: {
        "aurora-violet":
          "radial-gradient(60% 60% at 50% 50%, rgba(99,91,255,0.55) 0%, rgba(99,91,255,0) 70%)",
        "aurora-cyan":
          "radial-gradient(60% 60% at 50% 50%, rgba(53,214,232,0.35) 0%, rgba(53,214,232,0) 70%)",
        "brand-gradient":
          "linear-gradient(120deg, #8075FF 0%, #35D6E8 52%, #65E6B4 100%)",
        "brand-soft":
          "linear-gradient(135deg, rgba(128,117,255,0.22) 0%, rgba(53,214,232,0.12) 100%)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translate3d(0,0,0)" },
          "50%": { transform: "translate3d(0,-18px,0)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "33%": { transform: "translate3d(3%, -4%, 0) scale(1.05)" },
          "66%": { transform: "translate3d(-3%, 3%, 0) scale(0.97)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.85)", opacity: "0.7" },
          "80%, 100%": { transform: "scale(1.5)", opacity: "0" },
        },
        "draw-line": {
          from: { strokeDashoffset: "1200" },
          to: { strokeDashoffset: "0" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        "scale-in": "scale-in 0.28s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 9s ease-in-out infinite",
        drift: "drift 22s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.22,1,0.36,1) infinite",
        "toast-in": "toast-in 0.3s cubic-bezier(0.22,1,0.36,1) both",
        marquee: "marquee 32s linear infinite",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
