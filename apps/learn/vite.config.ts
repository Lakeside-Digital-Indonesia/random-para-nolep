import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The Rust server in apps/api. Without it the app still runs, only without accounts.
const proxy = { "/api": process.env.RPN_API ?? "http://127.0.0.1:4600" };

export default defineConfig({
  plugins: [react()],
  // Fonts and art come from the landing app, so both apps keep one copy.
  server: { port: 4500, strictPort: true, proxy, fs: { allow: ["../.."] } },
  preview: { port: 4500, strictPort: true, proxy },
});
