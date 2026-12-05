/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F4",
        oat: "#EFECE4",
        sand: "#C4B8A5",
        sage: {
          DEFAULT: "#465C4B",
          dark: "#2E4233",
          light: "#E8EFE9",
        },
        taupe: {
          DEFAULT: "#5A4F43",
          dark: "#3A322A",
          light: "#EFECE6",
        },
        clay: {
          DEFAULT: "#9A5B3D",
          dark: "#743F26",
          light: "#F8EAE3",
        },
        ink: "#181512",
      },
      boxShadow: {
        editorial: "0 8px 28px rgba(24, 21, 18, 0.08)",
        pill: "0 3px 10px rgba(24, 21, 18, 0.12)",
      },
    },
  },
  plugins: [],
};
