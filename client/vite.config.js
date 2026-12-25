import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tw from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tw()],
  server: { proxy: { "/api": "https://projects-6-wbhk.onrender.com" } },
});
