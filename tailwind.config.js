/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // ← agregar esta línea
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0f6b58",
        "primary-container": "#a1f2d9",
        "on-primary": "#e4fff4",
        secondary: "#43627d",
        "secondary-container": "#cce5ff",
        tertiary: "#625981",
        "tertiary-container": "#dacefd",
        surface: "#f6faf9",
        "on-surface": "#2a3433",
        "surface-container-low": "#eef5f3",
        "surface-container-lowest": "#ffffff",
        "outline-variant": "rgba(169, 180, 178, 0.2)",
      },
      fontFamily: {
        headline: ["Plus Jakarta Sans", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        lg: "2rem",
        xl: "3rem",
        full: "9999px",
      },
      boxShadow: {
        editorial: "0 12px 40px rgba(42, 52, 51, 0.06)",
      },
    },
  },
  plugins: [],
};