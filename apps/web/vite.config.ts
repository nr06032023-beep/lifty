import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Hosts permitidos para `vite preview`. Railway los inyecta por env; en otros
// deploys (VPS con Traefik) se pasan por PREVIEW_ALLOWED_HOSTS (lista separada
// por comas). Sin esto, vite preview responde "host not allowed".
const railwayHosts = [
  process.env.RAILWAY_PUBLIC_DOMAIN,
  process.env.RAILWAY_STATIC_URL,
  process.env.RAILWAY_SERVICE_WEB_URL
].filter((host): host is string => Boolean(host));

const extraHosts = (process.env.PREVIEW_ALLOWED_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

const allowedHosts = [...railwayHosts, ...extraHosts];

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts
  },
  server: {
    port: 5173
  }
});
