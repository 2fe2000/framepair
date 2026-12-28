import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "node:fs";
import { resolveRef, types, search, compose } from "./public/core.js";
const rows = JSON.parse(
  readFileSync(new URL("./public/catalog.json", import.meta.url)),
);
for (const row of rows)
  for (const item of [row, ...(row.views || []), row.depth, row.clay].filter(
    Boolean,
  ))
    for (const key of ["url", "thumb", "fit"])
      if (item[key]?.startsWith("/assets/"))
        item[key] = new URL("./public" + item[key], import.meta.url).href;
const server = new McpServer({ name: "framepair", version: "0.1.0" });
const result = (data) => ({
  content: [{ type: "text", text: JSON.stringify(data) }],
});
server.registerTool(
  "search",
  {
    description:
      "Find references in Korean or English. 인물, 의상, 포즈, 캐릭터 검색",
    inputSchema: {
      includeMature: z
        .boolean()
        .default(false)
        .describe("Only for adults who explicitly request mature content"),
      type: z.enum(types),
      query: z.string().default(""),
      offset: z.number().int().nonnegative().default(0),
    },
  },
  ({ type, query, offset, includeMature }) => {
    const hits = search(
      rows.filter((r) => includeMature || !r.adult),
      type,
      query,
    );
    return result({
      total: hits.length,
      items: hits.slice(offset, offset + 12),
    });
  },
);
server.registerTool(
  "compose",
  {
    description:
      "Compose one or six prompts. Attach images in returned order. 인물과 캐릭터는 하나만 선택. Style 0 daylight, 1 fashion, 2 film, 3 illustration, 4 documentary, 5 cinema, 6 everyday phone, 7 street at night, 8 indoor flash. Use empty ids with a nonempty brief for text-only prompts. Grid layout returns a single prompt and requires six=false.",
    inputSchema: {
      includeMature: z
        .boolean()
        .default(false)
        .describe("Only for adults who explicitly request mature content"),
      ids: z.array(z.string()).max(3),
      lang: z.enum(["ko", "en"]),
      style: z.number().int().min(0).max(8).default(6),
      brief: z.string().default(""),
      layout: z.enum(["single", "2x2", "3x2", "3x3", "cast"]).default("single"),
      six: z.boolean().default(false),
    },
  },
  ({ ids, lang, style, brief, six, layout, includeMature }) => {
    const refs = ids.map((id) =>
      resolveRef(
        rows.filter((r) => includeMature || !r.adult),
        id,
      ),
    );
    if (refs.includes(undefined)) throw Error("Unknown ID");
    return result({
      images: refs.map((x) => x.url),
      prompts: compose(refs, lang, style, brief, six, layout),
    });
  },
);
await server.connect(new StdioServerTransport());
