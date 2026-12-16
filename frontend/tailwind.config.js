/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        serif: ["Newsreader", "Georgia", "serif"],
        sans: ["system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#fdf6ed",
          100: "#fae9d1",
          200: "#f4cfa1",
          500: "#b86b2b",
          600: "#9c541f",
          700: "#7d4018",
        },
        espresso: "#2b1b12",
        cream: "#faf6f0",
      },
    },
  },
  plugins: [],
};
