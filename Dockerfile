# Imagen única del monorepo Lifty. Se usa para ambos servicios (backend y web);
# el rol se elige en runtime con SERVICE_TARGET (igual que en Railway, via
# tools/railway-start.mjs). El build del frontend hornea VITE_API_URL, así que
# se pasa como build-arg.
FROM node:22-slim

# openssl + ca-certificates: requeridos por Prisma en Debian slim.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app

# Copiamos todo el workspace y resolvemos dependencias con el lockfile.
COPY . .
RUN pnpm install --frozen-lockfile

# URL pública de la API, embebida en el bundle del frontend en build-time.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Genera el Prisma Client y compila el frontend (tsc + vite build).
RUN pnpm --filter @lifty/backend db:generate \
  && pnpm --filter @lifty/web build

# El arranque (db push + seed + start backend, o vite preview) lo decide
# SERVICE_TARGET dentro de railway-start.mjs.
CMD ["node", "tools/railway-start.mjs"]
