import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,        // allow LAN / tunnel access
    port: 5173,
    strictPort: true,
    allowedHosts: [
      ".trycloudflare.com", // ✅ allow all trycloudflare tunnel domains
    ],
  },
});
