import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17201c",
        moss: "#2f6f55",
        mint: "#dff6ea",
        coral: "#e86f52",
        amber: "#f6c65b",
        paper: "#fbfaf5",
        line: "#d9ddd2"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(23, 32, 28, 0.11)"
      }
    }
  },
  plugins: []
};

export default config;
