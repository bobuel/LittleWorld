import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml",
};
createServer(async (req, res) => {
  const path = resolve("." + (req.url === "/" ? "/index.html" : req.url.split("?")[0]));
  try {
    if (!path.startsWith(process.cwd() + sep) || !types[extname(path)]) throw Error();
    const data = await readFile(path);
    res.writeHead(200, { "Content-Type": types[extname(path)] });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(4178, "127.0.0.1", () => console.log("http://127.0.0.1:4178/"));
