import { bundled } from "./bundled.js";
import { cp, mkdir, readFile, writeFile, rm, access } from "node:fs/promises";
import { variants } from "./public/core.js";

const out = ".cache/site";
const rows = await bundled();
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of [
  "assets",
  "app.js",
  "core.js",
  "photography.js",
  "style.css",
]) {
  await cp("public/" + name, out + "/" + name, { recursive: true });
}
const html = await readFile("public/index.html", "utf8");
await writeFile(
  out + "/index.html",
  html.replace("<html ", '<html data-static="true" '),
);
const localFiles = new Set(
  rows
    .flatMap(variants)
    .flatMap((x) => [x.url, x.thumb, x.fit])
    .filter(Boolean),
);
for (const path of localFiles) {
  if (!path.startsWith("/assets/") || path.includes(".."))
    throw Error("Invalid bundled path " + path);
  await access(out + path);
}
await writeFile(
  out + "/catalog.json",
  JSON.stringify(rows, (_, v) =>
    typeof v === "string" && v.startsWith("/assets/") ? "." + v : v,
  ),
);
console.log(rows.length, "references,", localFiles.size, "assets");
