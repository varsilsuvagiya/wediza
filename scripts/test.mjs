// Runs Vitest with a normalized working directory.
// On Windows, a lowercase drive letter (e:\) makes Vitest load two module instances and every suite fails.
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase());
const result = spawnSync("npx", ["vitest", ...process.argv.slice(2)], { cwd, stdio: "inherit", shell: true });
process.exit(result.status ?? 1);
