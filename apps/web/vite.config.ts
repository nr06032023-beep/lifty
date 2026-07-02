import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const railwayHosts = [
  process.env.RAILWAY_PUBLIC_DOMAIN,
  process.env.RAILWAY_STATIC_URL,
  process.env.RAILWAY_SERVICE_WEB_URL
].filter((host): host is string => Boolean(host));

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: railwayHosts
  },
  server: {
    port: 5173
  }
});
