import { execSync } from "node:child_process";

const target = process.env.SERVICE_TARGET;
const port = process.env.PORT ?? "4173";

function run(command) {
  execSync(command, { stdio: "inherit", shell: true });
}

if (target === "backend") {
  run("pnpm --filter @lifty/backend db:push");
  run("pnpm --filter @lifty/backend start");
} else if (target === "web") {
  run(`pnpm --filter @lifty/web exec vite preview --host 0.0.0.0 --port ${port}`);
} else {
  throw new Error("SERVICE_TARGET must be backend or web.");
}
