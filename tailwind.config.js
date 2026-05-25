export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      screens: { xs: "475px" },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        heading: ["Plus Jakarta Sans", "sans-serif"],
      },
      colors: {
        slate: {
          850: "#1a2234",
        },
      },
    },
  },
  plugins: [],
};