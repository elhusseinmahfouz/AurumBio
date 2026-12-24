import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const types = {
  ".js": "text/javascript",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".csv": "text/csv",
  ".txt": "text/plain",
};
const root = new URL("./dist/", import.meta.url);
const server = createServer(async (req, res) => {
  try {
    const path =
      decodeURIComponent(new URL(req.url, "http://localhost").pathname).slice(
        1,
      ) || "index.html";
    if (
      path.includes("..") ||
      /[\\:%]/.test(path) ||
      !(
        path === "index.html" ||
        path === "data.js" ||
        path.startsWith("assets/")
      )
    )
      throw Error();
    const data = await readFile(new URL(path, root));
    res.writeHead(200, {
      "Content-Type": types[extname(path)] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("File not found");
  }
});
server.listen(4174, "127.0.0.1", () =>
  console.log("Open http://127.0.0.1:4174  |  Stop with Ctrl+C"),
);
