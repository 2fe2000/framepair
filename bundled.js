import { readFile, writeFile } from "node:fs/promises";
export async function bundled() {
  const load = async (name) =>
    JSON.parse(
      await readFile(
        new URL("./public/assets/" + name + "/catalog.json", import.meta.url),
      ),
    );
  const cast = await load("cast");
  return [
    ...(await load("korea")),
    ...cast,
    ...(await load("idols")),
    ...(await load("originals")),
    ...(await load("shisei")),
  ];
}
if (process.argv.includes("--offline"))
  await writeFile(
    new URL("./public/catalog.json", import.meta.url),
    JSON.stringify(await bundled()),
  );
