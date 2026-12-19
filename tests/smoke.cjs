const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = process.argv[2] || "http://127.0.0.1:4217";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXE,
  });
  const errors = [];
  try {
    for (const width of [390, 1366]) {
      const page = await browser.newPage({
        viewport: { width, height: 860 },
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(30000);
      page.setDefaultNavigationTimeout(90000);
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const get = async (path) => {
        await page.goto(base + path, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
        console.log(width, path, await page.title());
      };
      async function download(button) {
        const [file] = await Promise.all([
          page.waitForEvent("download"),
          page.click(button),
        ]);
        return fs.readFileSync(await file.path());
      }
      await get("/");
      assert.equal(await page.locator(".card").count(), 3);
      await page.click("#play");
      await page.click("#toggle");
      await page.click("#close");
      await page.click("#work .filters button:nth-child(2)");
      await page.click(".cover");
      assert.equal(await page.getAttribute("dialog a", "href"), "/phase/");
      await page.click("#inspect");
      await page.click("#criteria input >> nth=0");
      await page.fill("#comment", "Saved test note");
      await page.click("#tabs button:last-child");
      assert.match((await download("#export")).toString(), /Saved test note/);
      await get("/orbit/");
      assert.equal(await page.getAttribute("#play", "aria-label"), "Play");
      await page.fill("#name", "Lahore Sound & Print Festival");
      await page.click(".choices button:last-child");
      await page.keyboard.press("Tab");
      await page.click("#scrub");
      const frame = await download("#download");
      assert.equal(frame.readUInt32BE(16), 1080);
      assert.equal(frame.readUInt32BE(20), 1350);
      await get("/phase/");
      await page.click("#play");
      await page.waitForFunction(
        () => document.querySelector("#seek").value >= 1,
      );
      await page.click("#skip");
      await page.click("#play");
      assert(+(await page.inputValue("#seek")) >= 11);
      await page.click("label input >> nth=0");
      await page.keyboard.press("Home");
      await page.reload();
      assert(+(await page.inputValue("#seek")) >= 11);
      assert.equal(await page.inputValue("label input >> nth=0"), "0");
      await page.click("#next");
      assert.equal(await page.textContent("h1"), "Tidal bloom");
      await get("/veloce/");
      await page.fill("#start", "23:00");
      await page.fill("#train", "00:10");
      assert.match(await page.textContent("#buffer"), /No buffer/);
      await page.fill("#train", "00:05");
      assert.match(await page.textContent("#buffer"), /missed by 5:00/);
      await page.selectOption("#strategy", { index: 1 });
      assert.match(
        (await download("#download")).toString(),
        /10 \/ Finish \/ Lit \/ 5:20 \/ 55:00/,
      );
      await page.fill("#train", "");
      assert(await page.isDisabled("#download"));
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("All checks passed");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
