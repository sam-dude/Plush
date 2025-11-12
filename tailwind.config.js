/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#477eeb",
        "background-light": "#FAF7F5",
        "background-dark": "#111621",
        accent: "#C8A2C8",
        "card-blue": "#AEC6CF",
        "card-mint": "#BEE5B0",
        "card-peach": "#FFDAB9",
        "text-primary": "#4A4A4A",
        "text-secondary": "#888888",
      },
      fontFamily: {
        display: ["Lexend", "sans-serif"],
      },
    },
  },
  plugins: [],
};