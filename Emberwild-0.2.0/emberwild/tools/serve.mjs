import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../dist", import.meta.url)));
const port = Number(process.env.EMBERWILD_PORT ?? 4173);
const mime = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

const server = createServer(async (request, response) => {
  const rawPath = (request.url ?? "/").split("?")[0];
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    response.writeHead(400).end("Bad Request");
    return;
  }
  if (decodedPath.includes("\0") || decodedPath.split(/[\\/]/).includes("..")) {
    response.writeHead(403).end("Forbidden");
    return;
  }
  const requestUrl = new URL(decodedPath, "http://localhost");
  const relative = requestUrl.pathname.replace(/^\/+/, "");
  let candidate = resolve(root, relative || "index.html");
  if (candidate !== root && !candidate.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const info = await stat(candidate);
    if (info.isDirectory()) candidate = resolve(candidate, "index.html");
    const bytes = await readFile(candidate);
    const extension = extname(candidate);
    const cache = extension === ".html" || candidate.endsWith("sw.js")
      ? "no-cache"
      : "public, max-age=31536000, immutable";
    response.writeHead(200, {
      "Content-Type": mime[extension] ?? "application/octet-stream",
      "Cache-Control": cache,
      "Cross-Origin-Opener-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(bytes);
  } catch {
    try {
      const index = await readFile(resolve(root, "index.html"));
      response.writeHead(200, { "Content-Type": mime[".html"], "Cache-Control": "no-cache" });
      response.end(index);
    } catch {
      response.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Emberwild wurde noch nicht gebaut. Fuehre zuerst npm run build aus.");
    }
  }
});

server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}`;
  console.log(`Emberwild laeuft auf ${url}`);
  console.log("Beenden mit Strg+C");
  if (process.env.EMBERWILD_OPEN === "1" && process.platform === "win32") {
    const opener = spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" });
    opener.unref();
  }
});
