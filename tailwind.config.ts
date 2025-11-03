import type { Config } from "tailwindcss";
    import tailwindcssAnimate from "tailwindcss-animate";
import tailwindcssTypography from "@tailwindcss/typography";
import tailwindcssForms from "@tailwindcss/forms";
import tailwindcssAspectRatio from "@tailwindcss/aspect-ratio";
import tailwindcssContainerQueries from "@tailwindcss/container-queries";
import tailwindScrollbar from "tailwind-scrollbar";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
            "sans": [
                  "\"DM Sans\"",
                  "ui-sans-serif",
                  "system-ui",
                  "sans-serif"
            ],
            "heading": [
                  "\"Outfit\"",
                  "ui-sans-serif",
                  "system-ui",
                  "sans-serif"
            ],
            "mono": [
                  "\"Space Mono\"",
                  "ui-monospace",
                  "monospace"
            ]
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: `1.25rem`,
        md: `calc(1.25rem - 2px)`,
        sm: `calc(1.25rem - 4px)`,
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
      boxShadow: {
        sm: `0 2px 8px rgba(255, 107, 107, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08)`,
        md: `0 8px 24px rgba(255, 107, 107, 0.18), 0 4px 8px rgba(170, 70, 255, 0.12)`,
        lg: `0 20px 50px rgba(255, 107, 107, 0.25), 0 8px 16px rgba(170, 70, 255, 0.18), 0 0 0 1px rgba(255, 107, 107, 0.1)`,
      },
    },
  },
 	plugins: [ tailwindcssAnimate,
		tailwindcssTypography,
		tailwindcssForms,
		tailwindcssAspectRatio,
		tailwindcssContainerQueries,
		tailwindScrollbar({ nocompatible: true }),],
};

export default config;