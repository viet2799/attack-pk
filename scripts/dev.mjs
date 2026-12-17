import { spawn, execFileSync } from "node:child_process";
import { createConnection } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const offline = process.argv.includes("--offline");
const host = "127.0.0.1";
const web = "http://" + host + ":5173/";
const health = "http://" + host + ":3010/api/health";
function listening(port) {
  return new Promise((resolve) => {
    const conn = createConnection({ port, host });
    conn.once("connect", () => {
      conn.destroy();
      resolve(true);
    });
    conn.once("error", () => resolve(false));
  });
}
async function content(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return response.ok ? await response.text() : "";
  } catch {
    return "";
  }
}
async function isWeb() {
  return (
    (await content(web)).includes("<title>Vân Đài") &&
    (await content(web + "src/main.tsx")).includes(
      process.cwd() + "/packages/game-data/",
    )
  );
}
const processes = [];
let stopped = false;
function stop(code = 0) {
  if (stopped) return;
  stopped = true;
  process.exitCode = code;
  for (const child of processes) {
    if (!child.pid) continue;
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {}
  }
}
function start(app) {
  const child = spawn("npm", ["run", "dev"], {
    cwd: "apps/" + app,
    stdio: "inherit",
    detached: true,
  });
  processes.push(child);
  child.on("error", (err) => {
    console.error(err.message);
    stop(1);
  });
  child.on("exit", (code) => {
    if (!stopped) console.error(app + " đã dừng ngoài dự kiến.");
    stop(code || 1);
  });
}
async function main() {
  const reuse = await listening(5173);
  if (reuse) {
    if (!(await isWeb()))
      throw Error("Cổng 5173 đang được ứng dụng khác sử dụng.");
    console.log("Dùng lại web đang chạy tại " + web);
    if (offline) return;
  }
  if (!offline) {
    for (const port of [3010, 2567]) {
      if (await listening(port))
        throw Error(
          "Cổng " +
            port +
            " đang bận. Kiểm tra phiên chạy trước hoặc mở " +
            web,
        );
    }
    execFileSync("docker", ["compose", "up", "-d", "--wait", "db"], {
      stdio: "inherit",
    });
  }
  process.on("SIGINT", () => stop());
  process.on("SIGTERM", () => stop());
  if (!offline) {
    start("api");
    start("game-server");
  }
  if (!reuse) start("web");
  for (let i = 0; i < 90 && !stopped; i++) {
    if (
      (await isWeb()) &&
      (offline ||
        ((await listening(2567)) &&
          (await content(health)).includes('"status":"ok"')))
    ) {
      console.log("\nVân Đài đã sẵn sàng · " + web);
      if (!offline)
        console.log(
          "API và PostgreSQL · " +
            health +
            "\nGame server · ws://127.0.0.1:2567",
        );
      console.log("Ctrl+C dừng các dịch vụ Node vừa khởi động.");
      return;
    }
    await sleep(500);
  }
  if (!stopped)
    throw Error("Chưa kết nối được các dịch vụ. Kiểm tra log bên trên.");
}
main().catch((err) => {
  console.error(err.message);
  stop(1);
});
