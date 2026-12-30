import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  resolveRef,
  variants,
  compose,
  scenes,
  search,
  suggest,
} from "./public/core.js";
const rows = JSON.parse(readFileSync("public/catalog.json"));
const korean = JSON.parse(readFileSync("public/assets/korea/catalog.json"));
const count = korean.length;
const idols = JSON.parse(readFileSync("public/assets/idols/catalog.json"));
const cast = JSON.parse(readFileSync("public/assets/cast/catalog.json"));
test("Every entry has Korean and English instructions", () => {
  assert.equal(rows.length, 8807 + count + cast.length + idols.length);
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
    const textOnly = await call("compose", {
      ids: [],
      lang: "ko",
      brief: scenes[0][3],
    });
    assert.deepEqual(textOnly.images, []);
    assert.match(textOnly.prompts[0], /휴대폰/);
    const c = await call("compose", {
      ids: [cast[0].id],
      lang: "en",
      style: 5,
      layout: "3x2",
    });
    assert.equal(c.prompts.length, 1);
    assert.match(c.prompts[0], /3 columns and 2 rows/);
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
  assert.equal(
    rows.filter((r) => !r.adult).length,
    5793 + count + cast.length + idols.length,
  );
  assert.equal(rows.filter((r) => r.depth).length, 2383);
  assert.equal(
    rows.filter((r) => !r.idol).flatMap((r) => r.views || []).length,
    1889,
  );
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
  assert.equal(
    urls.size,
    9990 +
      2 * idols.flatMap((x) => x.views || []).length +
      korean.filter((x) => x.fit).length +
      2 * (count + cast.length + idols.length),
  );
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
    assert.equal(group.filter((r) => r.fit && !r.fitIdol).length, 2);
  }
  assert.ok(search(looks, "look", "Kpop").length >= 8);
  assert.equal(search(looks, "look", "한복 16세기")[0].id, "KR-011");
  assert.equal(search(looks, "look", "K-drama 1980s")[0].id, "KR-003");
  for (const x of looks) {
    assert.match(compose([x], "ko")[0], /장식의 수/);
    assert.match(compose([x], "en")[0], /trim placement/);
  }
});

test("Bilingual contact sheets keep single prompt and separate casting from identity", () => {
  assert.ok(cast.length >= 12);
  for (const x of cast) {
    assert.ok(
      x.credit.source.startsWith("https://commons.wikimedia.org/wiki/File:"),
    );
    assert.ok(x.credit.label.startsWith("CC BY"));
    assert.ok(x.credit.author);
    assert.ok(x.credit.license.includes("creativecommons.org"));
    assert.match(compose([x], "en")[0], /without copying/);
  }
  assert.equal(new Set(cast.map((x) => x.ko)).size, cast.length);
  assert.equal(
    new Set(cast.map((x) => readFileSync("public" + x.url).toString("base64")))
      .size,
    cast.length,
  );
  for (const lang of ["ko", "en"]) {
    for (const layout of ["2x2", "3x2", "3x3"]) {
      const a = compose([cast[0], korean[0]], lang, 4, "", false, layout);
      assert.equal(a.length, 1);
      assert.equal(
        a[0].match(/^\d+\. /gm).length,
        layout.split("x").reduce((a, b) => a * b),
      );
      assert.doesNotMatch(a[0], /Exclude grids|분할 화면/);
      assert.ok(a[0].includes(cast[0][lang]));
      assert.throws(() => compose([cast[0]], lang, 0, "", true, layout));
    }
    const [p] = compose([cast[0]], lang, 5, "", false, "cast");
    assert.match(p, /서로 다른|four different/);
    assert.doesNotMatch(p, /Preserve facial|비대칭/);
  }
});

test("Scene presets work without attachments in both languages", () => {
  assert.throws(() => compose([], "ko", 6, "   "));
  for (const [style, , , ko, en] of scenes) {
    for (const [lang, brief] of [
      ["ko", ko],
      ["en", en],
    ]) {
      const [text] = compose([], lang, style, brief);
      assert.ok(text.includes(brief));
      assert.doesNotMatch(text, /참고 이미지|reference/i);
      if (lang === "en") assert.doesNotMatch(text, /[가-힣]/);
      const [grid] = compose([], lang, style, brief, false, "2x2");
      assert.equal(grid.match(/^\d+\. /gm).length, 4);
      assert.match(
        compose([cast[0]], lang, style, brief)[0],
        /신원을 복제하지|without copying/,
      );
    }
  }
});
test("Fictional idols and artist photos have separate roles", () => {
  assert.ok(idols.length >= 8);
  assert.equal(new Set(idols.map((x) => x.id)).size, idols.length);
  const photos = cast.filter((x) => x.artist);
  assert.ok(photos.length >= 51);
  for (const q of ["K팝", "K-pop"]) {
    assert.equal(
      search(rows, "card", q).filter((x) => x.artist).length,
      photos.length,
    );
  }
  for (const [ko, en, size] of [
    ["에스파", "aespa", 4],
    ["아이브", "IVE", 6],
    ["방탄소년단", "BTS", 7],
    ["블랙핑크", "BLACKPINK", 4],
    ["트와이스", "TWICE", 9],
    ["뉴진스", "NewJeans", 5],
    ["레드벨벳", "Red Velvet", 5],
    ["르세라핌", "LE SSERAFIM", 5],
  ]) {
    const members = photos.filter((x) => x.group?.en === en);
    for (const q of [ko, en])
      assert.equal(search(members, "card", q).length, size);
    assert.equal(new Set(members.map((x) => x.title.ko)).size, size);
  }
  for (const lang of ["ko", "en"]) {
    const found = search(
      rows,
      "face",
      lang === "ko" ? "가상 아이돌" : "fictional idol",
    ).filter((x) => x.idol);
    assert.equal(found.length, idols.length);
    for (const x of found) {
      assert.ok(x.title[lang] && x.scene[lang]);
      for (const file of [x.url, x.thumb])
        assert.equal(
          readFileSync("public" + file).toString("ascii", 8, 12),
          "WEBP",
        );
      const [sheet] = compose([x, korean[0]], lang, 6, "", false, "2x2");
      assert.match(
        sheet,
        lang === "ko" ? /가상 인물의 눈매/ : /fictional subject/,
      );
      assert.ok(sheet.includes(korean[0][lang]));
    }
  }
});
test("Skin detail is bilingual and respects illustration mode", () => {
  const face = idols.find((x) => x.skinDetail);
  assert.ok(face);
  for (const lang of ["ko", "en"]) {
    const pattern = lang === "ko" ? /모공/ : /pores/;
    assert.match(compose([face], lang, 9)[0], pattern);
    assert.match(compose([face], lang, 6, "", false, "2x2")[0], pattern);
    assert.doesNotMatch(compose([face], lang, 3)[0], pattern);
  }
});
test("Featured figure shots keep the body framing unless overridden", () => {
  for (const frame of ["full", "three"]) {
    const face = idols.find((r) => r.frame === frame);
    assert.ok(face);
    assert.match(
      compose([face], "ko", 9)[0],
      frame === "full" ? /발끝/ : /허벅지/,
    );
    assert.match(
      compose([face], "en", 9)[0],
      frame === "full" ? /shoes/ : /mid-thigh/,
    );
  }
});

test("Stage try-ons have unique files, adult fictional references and source prompts", () => {
  const fits = korean.filter((x) => x.fitIdol);
  assert.ok(fits.length >= 24);
  assert.equal(new Set(fits.map((x) => x.fit)).size, fits.length);
  for (const x of fits) {
    assert.ok(idols.some((face) => face.id === x.fitIdol && face.idol));
    assert.equal(x.fit, x.url.replace(".webp", "-fit.webp"));
    assert.ok(x.fitPrompt.includes(x.en));
  }
});

test("021 stage portraits resolve to their own files and bilingual prompts", () => {
  for (const color of ["ruby", "pearl"]) {
    const v = resolveRef(rows, "IDOL-021:" + color);
    assert.equal(v.base, "IDOL-021");
    assert.ok(v.url.endsWith(color + ".webp"));
    for (const lang of ["ko", "en"])
      assert.ok(compose([v], lang)[0].includes(v[lang]));
  }
});

test("Expression and gaze stay bilingual for all shot formats", async () => {
  const { expressions } = await import("./public/core.js");
  const room = resolveRef(rows, "IDOL-101:room");
  for (const [i, entry] of expressions.entries()) {
    for (const [lang, j] of [
      ["ko", 2],
      ["en", 3],
    ]) {
      for (const layout of ["single", "2x2", "3x2", "3x3", "cast"]) {
        for (const prompt of compose(
          [room],
          lang,
          9,
          "",
          layout === "single",
          layout,
          i,
        )) {
          assert.ok(prompt.includes(entry[j]));
          assert.ok(!prompt.includes("undefined"));
        }
      }
    }
  }
  assert.throws(
    () => compose([room], "ko", 9, "", false, "single", 99),
    /expression/,
  );
});

test("Commons archive has distinct sources, per-file attribution and offline previews for each featured singer", async () => {
  const { photographs } = await import("./public/photography.js");
  const data = JSON.parse(readFileSync("public/assets/cast/archive.json"));
  const online = photographs(data, "./assets/");
  const previews = photographs(data, "/assets/", true);
  assert.ok(online.length >= 15000);
  const sources = new Set(cast.map((x) => decodeURIComponent(x.credit.source)));
  const ids = new Set();
  for (const x of online) {
    assert.ok(!ids.has(x.id));
    ids.add(x.id);
    const source = decodeURIComponent(x.credit.source);
    assert.ok(!sources.has(source), source);
    sources.add(source);
    assert.match(
      x.credit.source,
      /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
    );
    assert.match(
      x.credit.license,
      /^https:\/\/creativecommons\.org\/licenses\/by(-sa)?\/[234]\.0\/(kr\/)?$/,
    );
    assert.ok(x.credit.author && x.credit.title && x.group.ko && x.group.en);
    assert.equal(new URL(x.url).host, "upload.wikimedia.org");
    assert.ok(x.width > 0 && x.height > 0);
    assert.match(x.ko, /[가-힣]/);
    assert.match(x.en, /[A-Za-z]/);
  }
  for (const person of cast.filter((x) => x.artist)) {
    const set = previews.filter((x) => x.title.en === person.title.en);
    assert.ok(set.length >= 3, person.title.en);
    for (const x of set) {
      assert.equal(
        readFileSync("public" + x.thumb).toString("ascii", 8, 12),
        "WEBP",
      );
    }
  }
  const karina = search(online, "card", "카리나 2025");
  assert.ok(karina.length > 1);
  assert.deepEqual(
    karina.map((x) => x.id),
    search(online, "card", "Karina 2025").map((x) => x.id),
  );
  assert.match(compose([karina[0]], "en")[0], /without copying/);
});
