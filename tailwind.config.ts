import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#050510",
        shrine: "#9d2632",
        gold: "#e7c77a",
      },
    },
  },
  plugins: [],
};

export default config;
