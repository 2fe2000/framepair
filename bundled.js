import { readFile, writeFile } from "node:fs/promises";
export async function bundled() {
  const load = async (name) =>
    JSON.parse(
      await readFile(
        new URL("./public/assets/" + name + "/catalog.json", import.meta.url),
      ),
    );
  const cast = await load("cast");
  const artists = new Map([
    ["PHOTO-013", "BTS 방탄소년단 V 뷔"],
    ["PHOTO-014", "BLACKPINK 블랙핑크 Jennie 제니"],
    ["PHOTO-000", "IU 아이유"],
    ["PHOTO-012", "BLACKPINK 블랙핑크 Jisoo 지수"],
    ["PHOTO-015", "BTS 방탄소년단 Jungkook 정국"],
    ["PHOTO-020", "BIGBANG 빅뱅 지드래곤 G-Dragon"],
    ["PHOTO-021", "BTS 방탄소년단 RM 알엠"],
  ]);
  return [
    ...(await load("korea")),
    ...cast.map((x) =>
      artists.has(x.id)
        ? {
            ...x,
            artist: true,
            tags: x.tags + " K-pop 아이돌 idol " + artists.get(x.id),
          }
        : x,
    ),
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
