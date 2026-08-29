import { execSync } from "node:child_process";

const target = process.env.SERVICE_TARGET;
const port = process.env.PORT ?? "4173";

/** @param {string} command */
function run(command) {
  execSync(command, { stdio: "inherit", shell: true });
}

/**
 * Ejecuta un comando reintentando ante fallos transitorios. Sirve cuando la
 * base de datos todavía no aceptó conexiones al arrancar (en Docker Swarm no
 * hay depends_on: el backend puede iniciar antes que Postgres).
 * @param {string} command
 * @param {number} attempts
 * @param {number} delayMs
 */
function runWithRetry(command, attempts = 10, delayMs = 3000) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      run(command);
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.log(`Command failed (attempt ${attempt}/${attempts}), retrying in ${delayMs}ms...`);
      execSync(`node -e "setTimeout(()=>{}, ${delayMs})"`);
    }
  }
}

if (target === "backend") {
  // --accept-data-loss: la reestructuración eliminó tablas placeholder (Booking,
  // ManagedFile, etc.); sin el flag, db push aborta y el servicio no arranca.
  // Se reintenta porque la DB puede no estar lista en el primer arranque.
  runWithRetry("pnpm --filter @lifty/backend db:push:deploy");
  // El seed es idempotente (busca por nombre antes de crear), asi que correrlo
  // en cada arranque solo agrega los ejercicios/plantillas que falten.
  run("pnpm --filter @lifty/backend db:seed");
  run("pnpm --filter @lifty/backend start");
} else if (target === "web") {
  run(`pnpm --filter @lifty/web exec vite preview --host 0.0.0.0 --port ${port}`);
} else {
  throw new Error("SERVICE_TARGET must be backend or web.");
}
