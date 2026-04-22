/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        app: {
          bg: "#0B0F14",
          surface: "#111827",
          panel: "#151B23",
          border: "#263241",
          muted: "#94A3B8",
          text: "#E5E7EB",
          accent: "#38BDF8",
        },
      },
      boxShadow: {
        panel: "0 18px 60px rgba(0, 0, 0, 0.28)",
      },
    },
  },
  plugins: [],
};
