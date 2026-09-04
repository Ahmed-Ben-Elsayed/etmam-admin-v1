/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#e8f2ee",
          100: "#c2dcd0",
          200: "#99c4b1",
          300: "#6fac91",
          400: "#499272",
          500: "#2d7957",
          600: "#1d5e41",
          700: "#063B26", // Deep green color
          800: "#032819",
          900: "#01160d",
        }
      },
      fontFamily: {
        cairo: ["Cairo", "sans-serif"],
        tajawal: ["Tajawal", "sans-serif"],
        inter: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
