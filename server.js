import { resolveRef } from "./public/core.js";
import http from "node:http";
import { stat, readFile } from "node:fs/promises";
const port = Number(process.env.PORT || 4317);
const files = {
  "/": "index.html",
  "/app.js": "app.js",
  "/photography.js": "photography.js",
  "/assets/cast/archive.json": "assets/cast/archive.json",
  "/core.js": "core.js",
  "/style.css": "style.css",
  "/catalog.json": "catalog.json",
};
const catalogURL = new URL("./public/catalog.json", import.meta.url);
let rows, localFiles, catalogStamp;
async function refreshCatalog() {
  const info = await stat(catalogURL);
  const stamp = info.ino + "-" + info.mtimeMs;
  if (stamp === catalogStamp) return;
  const next = JSON.parse(await readFile(catalogURL));
  const files = new Set(
    next
      .flatMap((x) => [x, ...(x.views || []), x.depth, x.clay].filter(Boolean))
      .flatMap((x) => [x.url, x.thumb, x.fit].filter(Boolean))
      .filter((url) => url.startsWith("/assets/")),
  );
  rows = next;
  localFiles = files;
  catalogStamp = stamp;
}
await refreshCatalog();
function asset(url) {
  if (!localFiles.has(url)) throw Error("Unknown asset");
  return readFile(new URL("./public" + url, import.meta.url));
}
const mime = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  json: "application/json",
};
const key = process.env.OPENAI_API_KEY;
export const server = http
  .createServer(async (req, res) => {
    try {
      if (
        !["localhost", "127.0.0.1"].includes(req.headers.host?.split(":")[0])
      ) {
        res.writeHead(403).end();
        return;
      }
      if (
        req.url === "/catalog.json" ||
        req.url === "/image" ||
        (req.url?.startsWith("/assets/") && !localFiles.has(req.url))
      )
        await refreshCatalog();
      if (
        req.method === "GET" &&
        /^\/assets\/cast\/previews\/\d+\.webp$/.test(req.url)
      ) {
        res.setHeader("Content-Type", "image/webp");
        return res.end(
          await readFile(new URL("./public" + req.url, import.meta.url)),
        );
      }
      if (req.method === "GET" && localFiles.has(req.url)) {
        res.setHeader("Content-Type", "image/webp");
        return res.end(await asset(req.url));
      }
      if (req.method === "GET" && Object.hasOwn(files, req.url)) {
        const f = files[req.url];
        res.setHeader(
          "Content-Type",
          mime[f.split(".").pop()] + "; charset=utf-8",
        );
        return res.end(
          await readFile(new URL("./public/" + f, import.meta.url)),
        );
      }
      if (req.url === "/status")
        return res.end(JSON.stringify({ enabled: !!key }));
      if (
        !key ||
        req.method !== "POST" ||
        req.url !== "/image" ||
        req.headers.origin !== "http://" + req.headers.host ||
        req.headers["content-type"] !== "application/json"
      )
        return res.writeHead(403).end();
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 12000000) return res.writeHead(413).end();
      }
      const { ids, prompt, photo } = JSON.parse(body);
      if (
        !Array.isArray(ids) ||
        ids.length < 1 ||
        ids.length > 3 ||
        typeof prompt !== "string" ||
        !prompt.trim() ||
        prompt.length > 8000
      )
        throw Error();
      const form = new FormData();
      form.set("model", "gpt-image-1.5");
      form.set("prompt", prompt);
      form.set("size", "1024x1536");
      for (const id of ids) {
        let blob;
        if (
          id === "local" &&
          /^data:image\/(png|jpeg|webp);base64,/.test(photo)
        )
          blob = await (await fetch(photo)).blob();
        else {
          const row = resolveRef(rows, id);
          if (!row) throw Error();
          if (localFiles.has(row.url))
            blob = new Blob([await asset(row.url)], { type: "image/webp" });
          else {
            const response = await fetch(row.url, {
              redirect: "error",
              signal: AbortSignal.timeout(25000),
            });
            if (!response.ok) throw Error();
            blob = await response.blob();
          }
        }
        if (!["image/png", "image/jpeg", "image/webp"].includes(blob.type))
          throw Error();
        form.append("image[]", blob, "ref." + blob.type.split("/")[1]);
      }
      const output = await fetch("https://api.openai.com/v1/images/edits", {
        method: "POST",
        headers: { Authorization: "Bearer " + key },
        body: form,
        signal: AbortSignal.timeout(240000),
      });
      if (!output.ok) return res.writeHead(output.status).end();
      const data = await output.json();
      res.setHeader("Content-Type", "image/png");
      res.end(Buffer.from(data.data[0].b64_json, "base64"));
    } catch {
      res.writeHead(502).end();
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + server.address().port),
  );
