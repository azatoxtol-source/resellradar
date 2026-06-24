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
        ink: "#edf2f6",
        void: "#05070a",
        paper: "#080b10",
        panel: "#10151c",
        panelStrong: "#171e27",
        line: "#2c333d",
        muted: "#b3bdc7",
        chrome: "#dce5ec",
        moss: "#76e8b3",
        mint: "#11271e",
        coral: "#78a9ff",
        amber: "#dce5ec"
      },
      boxShadow: {
        soft: "0 22px 70px rgba(0, 0, 0, 0.34)",
        metal: "0 0 0 1px rgba(220, 229, 236, 0.08), 0 20px 70px rgba(0, 0, 0, 0.42)"
      }
    }
  },
  plugins: []
};

export default config;
