import { execSync } from "node:child_process";

const target = process.env.SERVICE_TARGET;

/** @param {string} command */
function run(command) {
  execSync(command, { stdio: "inherit", shell: true });
}

if (target === "backend") {
  run("pnpm --filter @lifty/backend db:generate");
} else if (target === "web") {
  run("pnpm --filter @lifty/web build");
} else {
  run("pnpm --filter @lifty/backend db:generate");
  run("pnpm --filter @lifty/web build");
}
