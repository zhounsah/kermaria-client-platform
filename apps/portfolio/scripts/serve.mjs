import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
export async function serve(directory = "out") {
  const base = process.env.PORTFOLIO_BASE ?? "/portfolio-v2";
  const root = path.resolve(directory);
  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript",
    ".webp": "image/webp",
    ".png": "image/png",
    ".mp3": "audio/mpeg",
    ".svg": "image/svg+xml",
    ".pdf": "application/pdf",
    ".json": "application/json",
    ".txt": "text/plain",
  };
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      if (!url.pathname.startsWith(base + "/")) throw Error();
      const file = path.resolve(
        root,
        decodeURIComponent(url.pathname.slice(base.length + 1)) || "index.html",
      );
      if (!file.startsWith(root + path.sep)) throw Error();
      const body = await readFile(file);
      res.writeHead(200, {
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: "http://127.0.0.1:" + server.address().port + base,
    close: () => server.close(),
  };
}
