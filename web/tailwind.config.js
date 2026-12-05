/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F6F3EC",
        oat: "#EAE4D8",
        sand: "#D8CFC0",
        sage: {
          DEFAULT: "#6F8173",
          dark: "#5A6C5E",
          light: "#EEF2EE",
        },
        taupe: {
          DEFAULT: "#958572",
          dark: "#635749",
          light: "#EFECE6",
        },
        clay: {
          DEFAULT: "#B28369",
          dark: "#986B53",
          light: "#F6ECE6",
        },
        ink: "#2D2926",
      },
      boxShadow: {
        editorial: "0 8px 28px rgba(45, 41, 38, 0.06)",
        pill: "0 3px 10px rgba(45, 41, 38, 0.08)",
      },
    },
  },
  plugins: [],
};
