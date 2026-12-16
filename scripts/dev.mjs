import { spawn, execFileSync } from "node:child_process";
execFileSync("docker", ["compose", "up", "-d", "--wait", "db"], {
  stdio: "inherit",
});
const processes = ["api", "game-server", "web"].map((app) =>
  spawn("pnpm", ["--filter", "@vd/" + app, "dev"], {
    stdio: "inherit",
    detached: true,
  }),
);
function stop() {
  for (const p of processes)
    try {
      process.kill(-p.pid, "SIGTERM");
    } catch {}
}
for (const p of processes)
  p.on("exit", (code) => {
    if (code) process.exitCode = code;
    stop();
  });
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
