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
    await page.goto("http://127.0.0.1:4317");
    const click = (s) => page.locator(s).first().click();
    await page.locator("#collections button").getByText("한국 컬렉션").click();
    assert.equal(
      await page.innerText("#count"),
      catalog.length.toLocaleString("ko-KR") + "개",
    );
    await click("#fits");
    assert.equal(await page.locator("#grid button").count(), 10);
    await click("#grid button");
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
    assert.ok((await page.locator("#grid button").count()) >= 1);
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
    await click("#adult");
    assert.match(await page.innerText("#count"), /1,000/);
    await click("#adult");
    assert.match(await page.innerText("#count"), /620/);
    console.log(width, "ok");
    await page.close();
  }
} finally {
  await browser.close();
}
