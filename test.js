import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  resolveRef,
  variants,
  compose,
  search,
  suggest,
} from "./public/core.js";
const rows = JSON.parse(readFileSync("public/catalog.json"));
const korean = JSON.parse(readFileSync("public/assets/korea/catalog.json"));
const count = korean.length;
test("Every entry has Korean and English instructions", () => {
  assert.equal(rows.length, 8807 + count);
  for (const r of rows) {
    const ko = compose([r], "ko")[0],
      en = compose([r], "en")[0];
    assert.match(r.ko, /[가-힣]/);
    assert.match(r.en, /[a-z]/i);
    assert.doesNotMatch(ko + en, /undefined|\p{Script=Han}/u);
    assert.doesNotMatch(en, /[가-힣]/);
    assert.ok(ko.includes(r.ko) && en.includes(r.en));
  }
});
test("Equivalent searches, six unique shots, consistent references", () => {
  assert.equal(
    search(rows, "pose", "손가락 하트")[0].id,
    search(rows, "pose", "finger heart")[0].id,
  );
  for (let i = 0; i < 4; i++) {
    const { look, pose } = suggest(rows, i, () => 0);
    for (const lang of ["ko", "en"]) {
      const a = compose(
        [rows.find((r) => r.type === "face"), look, pose],
        lang,
        i,
        "",
        true,
      );
      assert.equal(new Set(a).size, 6);
      assert.ok(a.every((p) => p.indexOf(look[lang]) < p.indexOf(pose[lang])));
    }
  }
});
test("Real MCP stdio search and compose", async () => {
  const client = new Client({ name: "test", version: "1" });
  try {
    await client.connect(
      new StdioClientTransport({ command: process.execPath, args: ["mcp.js"] }),
    );
    const call = async (name, args) =>
      JSON.parse(
        (await client.callTool({ name, arguments: args })).content[0].text,
      );
    const a = await call("search", { type: "look", query: "니트" });
    const b = await call("compose", {
      ids: [a.items[0].id],
      lang: "en",
      six: true,
    });
    assert.equal(b.images[0], a.items[0].url);
    assert.equal(b.prompts.length, 6);
  } finally {
    await client.close();
  }
});
test("Mock image provider receives exact prompt and references in order", async () => {
  process.env.PORT = "0";
  process.env.OPENAI_API_KEY = "mock-only";
  const { server } = await import("./server.js");
  if (!server.listening) await new Promise((r) => server.once("listening", r));
  const origin = "http://127.0.0.1:" + server.address().port;
  const original = global.fetch;
  const refs = [
    rows.find((r) => r.type === "face"),
    resolveRef(rows, "shisei-C001:back"),
    resolveRef(rows, "full_single_P001_front:depth"),
  ];
  let received;
  global.fetch = async (url, options) => {
    if (url === "https://api.openai.com/v1/images/edits") {
      received = options.body;
      return Response.json({ data: [{ b64_json: "AQID" }] });
    }
    return new Response(url, { headers: { "Content-Type": "image/webp" } });
  };
  try {
    for (const lang of ["ko", "en"]) {
      const prompt = compose(refs, lang)[0];
      const res = await original(origin + "/image", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify({ ids: refs.map((x) => x.id), prompt }),
      });
      assert.equal(res.status, 200);
      assert.equal(received.get("prompt"), prompt);
      assert.deepEqual(
        await Promise.all(received.getAll("image[]").map((x) => x.text())),
        refs.map((x) =>
          x.url.startsWith("/assets/")
            ? readFileSync("public" + x.url, "utf8")
            : x.url,
        ),
      );
    }
  } finally {
    global.fetch = original;
    server.close();
  }
});
test("Full file inventory and pair prompts", () => {
  const urls = new Set(
    rows
      .flatMap(variants)
      .flatMap((x) => [x.url, x.thumb, x.fit].filter(Boolean))
      .filter((u) => u.startsWith("https://ai-pose-gallery.anhao.app/")),
  );
  assert.equal(urls.size, 13568);
  assert.equal(rows.filter((r) => !r.adult).length, 5793 + count);
  assert.equal(rows.filter((r) => r.depth).length, 2383);
  assert.equal(rows.flatMap((r) => r.views || []).length, 1889);
  for (const r of rows.filter((r) => r.pair)) {
    assert.match(compose([r], "ko")[0], /성인 두 명/);
    assert.match(compose([r], "en")[0], /two adults/);
  }
});
test("Every bundled image has a local WebP file", () => {
  const urls = new Set(
    rows
      .flatMap(variants)
      .flatMap((x) => [x.url, x.thumb, x.fit].filter(Boolean))
      .filter((x) => x.startsWith("/assets/")),
  );
  assert.equal(urls.size, 10000 + 2 * count);
  for (const url of urls)
    assert.equal(
      readFileSync("public" + url).toString("ascii", 8, 12),
      "WEBP",
      url,
    );
});
test("Korean collection search, era filters, prompt fidelity and examples", async () => {
  const { matchesCollection } = await import("./public/core.js");
  const looks = rows.filter((r) => matchesCollection(r, "korea", ""));
  assert.ok(count >= 40);
  assert.equal(looks.length, count);
  assert.deepEqual(
    looks.map((r) => r.id),
    korean.map((r) => r.id),
  );
  assert.equal(new Set(looks.map((r) => r.prompt)).size, count);
  assert.equal(new Set(looks.map((r) => r.ko)).size, count);
  for (const key of ["pop", "drama", "hanbok", "street", "work"]) {
    const group = looks.filter((r) => matchesCollection(r, key, ""));
    assert.ok(group.length >= 8);
    assert.equal(group.filter((r) => r.fit).length, 2);
  }
  assert.ok(search(looks, "look", "Kpop").length >= 8);
  assert.equal(search(looks, "look", "한복 16세기")[0].id, "KR-011");
  assert.equal(search(looks, "look", "K-drama 1980s")[0].id, "KR-003");
  for (const x of looks) {
    assert.match(compose([x], "ko")[0], /장식의 수/);
    assert.match(compose([x], "en")[0], /trim placement/);
  }
});
