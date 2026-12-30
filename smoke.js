import { readFileSync } from "node:fs";
const catalog = JSON.parse(readFileSync("public/assets/korea/catalog.json"));

import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1360, 390]) {
    const page = await browser.newPage({
      locale: "ko-KR",
      viewport: { width, height: 920 },
    });
    page.on("pageerror", (err) => console.error(err));
    await page.goto(process.env.FRAMEPAIR_URL || "http://127.0.0.1:4317");
    const click = (s) => page.locator(s).first().click();
    await page.waitForSelector("#grid .figure");
    await page.waitForFunction(() =>
      [...document.querySelectorAll("#grid img")]
        .slice(0, 4)
        .every((x) => x.naturalWidth > 0),
    );
    await page.screenshot({ path: "/tmp/featured-" + width + ".png" });
    await page.locator("#themes button").getByText("전신 · 반신").click();
    assert.ok((await page.locator("#grid .figure").count()) >= 4);
    await click("#grid .figure");
    assert.match(await page.inputValue("#prompt"), /체형/);
    await page.selectOption("#expression", "1");
    assert.match(await page.inputValue("#prompt"), /입꼬리/);
    await click("#language");
    assert.equal(await page.inputValue("#expression"), "1");
    assert.match(await page.inputValue("#prompt"), /corner of the mouth/);
    await click("#language");
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    const checkOriginal = async (rows) => {
      await click("#sources summary");
      const id = (await page.innerText("#sources summary")).split(" ")[0];
      const source = rows
        .flatMap((x) => [x, ...(x.views || [])])
        .find((x) => x.id === id).prompt;
      assert.equal(await page.inputValue("#sources textarea"), source);
      await click("#sources button");
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        source,
      );
      await click("#reset");
      assert.ok(await page.isHidden("#sources"));
    };
    await checkOriginal(
      JSON.parse(readFileSync("public/assets/idols/catalog.json")),
    );
    await page.fill("#query", "IDOL-101");
    await click("#grid .widePortrait .figure");
    for (const [label, suffix] of [
      ["세로 원본", ""],
      ["가로 스냅", "-room"],
    ]) {
      await page.locator("#variants button").getByText(label).click();
      assert.equal(
        await page.locator("#slots a").first().getAttribute("href"),
        "/assets/idols/IDOL-101" + suffix + ".webp",
      );
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await click("#reset");
    await page.fill("#query", "IDOL-021");
    await click("#grid .portrait");
    for (const [label, suffix] of [
      ["레드 벨벳", "-ruby"],
      ["펄 화이트", "-pearl"],
      ["얼굴 원본", ""],
    ]) {
      await page.locator("#variants button").getByText(label).click();
      assert.equal(
        await page.locator("#slots a").first().getAttribute("href"),
        "/assets/idols/IDOL-021" + suffix + ".webp",
      );
    }
    await click("#reset");
    await click("nav button:nth-child(4)");
    await click("#scenes button");
    assert.match(await page.inputValue("#prompt"), /젓가락/);
    assert.ok(await page.isDisabled("#generate"));
    assert.ok(await page.isEnabled("#copy"));
    await click("#language");
    assert.match(await page.inputValue("#prompt"), /chopsticks/);
    await click("#scenes button:nth-child(2)");
    assert.match(await page.inputValue("#prompt"), /headlights/);
    await click("#language");
    await click("#reset");
    await page.locator("#themes button").getByText("K팝 실사진").click();
    assert.equal(await page.locator("#grid article").count(), 24);
    await page.waitForSelector('#singer option[value="Jimin"]', {
      state: "attached",
    });
    await page.waitForFunction(() =>
      document.querySelector("#photoInfo").textContent.includes("공용"),
    );
    await page.selectOption("#band", "BTS");
    await page.selectOption("#singer", "Jimin");
    assert.ok((await page.locator("#grid article").count()) > 1);
    await click("#grid article > button:first-child");
    assert.equal(await page.locator("#credit a").count(), 3);
    await click("#reset");
    await page.locator("#themes button").getByText("가상 아이돌").click();
    await page.locator("#themes button").getByText("피부 결 시리즈").click();
    await click(".inspect");
    await page.getByRole("button", { name: "비교하기", exact: true }).click();
    await page.locator("#proofTools button").getByText("피부 결").click();
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".faceView img").length === 2 &&
        [...document.querySelectorAll(".faceView img")].every(
          (i) => i.naturalWidth >= 768 && i.parentElement.scrollLeft > 0,
        ),
    );
    assert.ok(
      await page
        .locator("#proof")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await page.screenshot({ path: "/tmp/skin-" + width + ".png" });
    await page.locator("#proofTools button").getByText("100%").click();
    await page.waitForFunction(() =>
      [...document.querySelectorAll(".faceView img")].every(
        (i) => i.width === i.naturalWidth && i.parentElement.scrollLeft > 0,
      ),
    );
    await click("#proofActions button:nth-child(2)");
    assert.equal(await page.inputValue("#style"), "9");
    assert.match(await page.inputValue("#prompt"), /모공/);
    await click("#grid article > button:first-child");
    assert.match(await page.inputValue("#prompt"), /가상 인물/);
    await page.screenshot({ path: "/tmp/idols-" + width + ".png" });
    await click("#reset");
    await click("nav button:nth-child(4)");
    await click("#grid article > button:first-child");
    assert.equal(await page.locator("#credit a").count(), 2);
    await click(".heart");
    await click("#saved");
    assert.equal(await page.locator("#grid article").count(), 1);
    await page.selectOption("#layout", "3x3");
    assert.match(await page.inputValue("#prompt"), /9컷/);
    await page.selectOption("#layout", "cast");
    assert.match(await page.inputValue("#prompt"), /서로 다른/);
    await click("#saved");
    await click("#reset");
    await page.waitForFunction(
      () => document.querySelector("#grid img")?.naturalWidth > 0,
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() =>
      [...document.querySelectorAll("#grid img")]
        .slice(0, 8)
        .every((x) => x.naturalWidth > 0),
    );
    await page.screenshot({ path: "/tmp/cast-" + width + ".png" });
    await click("nav button:nth-child(2)");
    await page
      .locator("#collections button")
      .getByText("여성 무대 의상")
      .click();
    assert.equal(
      await page.innerText("#count"),
      catalog.filter((x) => x.womenStage).length + "개",
    );
    const ordered = catalog
      .filter((x) => x.womenStage)
      .sort((a, b) => (a.stageRank ?? Infinity) - (b.stageRank ?? Infinity));
    const firstFit = ordered.find((x) => x.fit);
    assert.equal(
      await page.locator("#grid img").first().getAttribute("src"),
      ordered[0].fit || ordered[0].thumb,
    );
    await page.fill("#query", firstFit.id);
    await click("#grid button");
    assert.equal(await page.locator("#compare img").count(), 2);
    assert.equal(
      await page.locator("#grid img").first().getAttribute("src"),
      firstFit.fit,
    );
    await page.locator("#sources summary").last().click();
    await page.locator("#sources button").last().click();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      firstFit.fitPrompt,
    );
    await page.locator("#compare button").click();
    assert.ok(
      (await page.locator("#slots a").first().getAttribute("href")).includes(
        firstFit.fitIdol,
      ),
    );
    await page.locator("#slots button").first().click();
    await checkOriginal(catalog);
    await click("nav button:nth-child(2)");
    await page.locator("#collections button").getByText("한국 컬렉션").click();
    assert.equal(
      await page.innerText("#count"),
      catalog.length.toLocaleString("ko-KR") + "개",
    );
    await click("#fits");
    assert.equal(
      await page.innerText("#count"),
      catalog.filter((x) => x.fit).length + "개",
    );
    await click("#grid button");
    await page
      .locator("#grid img, #compare img")
      .evaluateAll((images) =>
        images.forEach((img) => (img.loading = "eager")),
      );
    await page.waitForFunction(
      () =>
        document.querySelectorAll("#compare img").length === 2 &&
        [...document.querySelectorAll("#compare img, #grid img")].every(
          (x) => x.naturalWidth > 0,
        ),
      null,
      { timeout: 7000 },
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ path: "/tmp/kr-" + width + ".png" });
    await click("#fits");
    await page.locator("#collections button").getByText("한복").click();
    await page.locator("#eraBar button").getByText("16세기").click();
    assert.ok((await page.locator("#grid article").count()) >= 1);
    await click("#grid button");
    assert.match(await page.inputValue("#prompt"), /긴 저고리/);
    await click("#language");
    assert.match(await page.inputValue("#prompt"), /16th century/);
    await click("#language");
    await click("#collections button");
    await page.fill("#query", "FP-006");
    await page.waitForFunction(
      () => document.querySelector("#grid img")?.naturalWidth > 0,
    );
    await click("#grid button");
    assert.match(await page.inputValue("#prompt"), /한복/);
    await click("nav button:first-child");
    await click("#grid button");
    await click("nav button:nth-child(2)");
    await page.fill("#query", "니트");
    await click("#grid button");
    await click("nav button:nth-child(3)");
    await click("#grid button");
    await page.locator("#angles button").getByText("하이앵글").click();
    await page.fill("#brief", "서울 거리");
    await click("#six");
    assert.equal(await page.locator("#shots button").count(), 6);
    assert.match(await page.inputValue("#prompt"), /하이앵글/);
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll("#slots img")].every(
          (i) => i.naturalWidth > 0,
        ),
      null,
      { timeout: 15000 },
    );
    await page.screenshot({ path: "/tmp/framepair-" + width + ".png" });
    await click("#variants button:last-child");
    assert.match(await page.inputValue("#prompt"), /깊이 지도/);
    assert.match(
      await page.locator("#slots a").last().getAttribute("href"),
      /depth/,
    );
    await click("#variants button:first-child");
    await click("#language");
    assert.match(await page.inputValue("#prompt"), /High angle/);
    assert.equal(await page.inputValue("#brief"), "");
    await page.selectOption("#output", "ko");
    assert.equal(await page.inputValue("#brief"), "서울 거리");
    await click("nav button:nth-child(4)");
    await click("#grid button");
    assert.match(await page.inputValue("#prompt"), /교체/);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    const download = page.waitForEvent("download");
    await click("#save");
    assert.equal((await download).suggestedFilename(), "framepair-ko.txt");
    page.on("dialog", (d) => d.accept());
    await page.getByText("External cards", { exact: true }).click();
    await click("#adult");
    assert.equal(await page.innerText("#count"), "1,000 references");
    await click("#adult");
    assert.equal(await page.innerText("#count"), "620 references");
    console.log(width, "ok");
    await page.close();
  }
} finally {
  await browser.close();
}
