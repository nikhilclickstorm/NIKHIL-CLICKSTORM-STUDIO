/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  safelist: [
    "animate-slide-left",
    "animate-slide-right",
    "animate-fade-up",
    "animate-float",
    "animate-marquee",
    "is-in",
    "is-visible",
    "is-open",
    "is-active",
    "active",
    "active-item",
    "open",
    "service-card-selected",
    "border-green-500/40",
    "bg-green-950/30",
    "text-green-200",
    "border-red-500/40",
    "bg-red-950/30",
    "text-red-200"
  ],
  theme: {
    extend: {
      colors: {
        ncs: {
          bg: "#0B0B0D",
          secondary: "#111114",
          card: "#17171B",
          border: "#29292F",
          orange: "#FF6A1A",
          "orange-hover": "#FF812F",
          heading: "#FFFFFF",
          body: "#A5A5A5"
        }
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', "sans-serif"],
        sans: ["Inter", "sans-serif"]
      },
      boxShadow: {
        "glow-orange": "0 0 25px -5px rgba(255, 106, 26, 0.3)",
        "glow-orange-lg": "0 0 40px -5px rgba(255, 106, 26, 0.4)"
      }
    }
  },
  plugins: []
};
