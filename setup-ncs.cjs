const fs = require("fs");
const path = require("path");

const root = __dirname;
const htmlPath = path.resolve(root, "..", "NCS_CLICKSTORM_FINAL_FRONTEND.html");

fs.mkdirSync(path.join(root, "src/styles"), { recursive: true });
fs.mkdirSync(path.join(root, "public/images"), { recursive: true });

// 1. Ensure src/main.jsx imports ./styles/ncs.css
fs.writeFileSync(
  path.join(root, "src/main.jsx"),
  `import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/ncs.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
`,
  "utf8"
);
console.log("✔ Wrote src/main.jsx with ./styles/ncs.css");

// 2. Write postcss.config.js & tailwind.config.js
fs.writeFileSync(
  path.join(root, "postcss.config.js"),
  `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};
`,
  "utf8"
);

fs.writeFileSync(
  path.join(root, "tailwind.config.js"),
  `/** @type {import('tailwindcss').Config} */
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
`,
  "utf8"
);
console.log("✔ Wrote postcss.config.js and tailwind.config.js");

// 3. Extract CSS from NCS_CLICKSTORM_FINAL_FRONTEND.html into src/styles/ncs.css
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const match = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  const rawCss = match && match[1] ? match[1].trim() : "";
  const cssContent = `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n${rawCss}\n`;
  fs.writeFileSync(path.join(root, "src/styles/ncs.css"), cssContent, "utf8");
  console.log("✔ Wrote src/styles/ncs.css (" + cssContent.length + " chars)");
} else {
  console.log("✖ Could not find NCS_CLICKSTORM_FINAL_FRONTEND.html at:", htmlPath);
}

// 4. Check public/images contents
const imgDir = path.join(root, "public/images");
const imgFiles = fs.readdirSync(imgDir);
console.log("ℹ Files in public/images (" + imgFiles.length + "):", imgFiles.join(", ") || "(none)");
