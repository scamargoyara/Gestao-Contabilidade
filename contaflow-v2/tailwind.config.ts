import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'DM Sans'", "sans-serif"],
        display: ["'Syne'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        brand: {
          50:  "hsl(var(--brand-hsl) / 0.08)",
          100: "hsl(var(--brand-hsl) / 0.15)",
          200: "hsl(var(--brand-hsl) / 0.25)",
          400: "hsl(var(--brand-hsl) / 0.6)",
          500: "hsl(var(--brand-hsl) / 0.8)",
          600: "hsl(var(--brand-hsl) / 1)",
          700: "hsl(var(--brand-hsl) / 1)",
          800: "hsl(var(--brand-hsl) / 1)",
        },
      },
      borderRadius: { lg: "0.75rem", md: "0.5rem", sm: "0.375rem" },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
