import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await browser.newPage({
      viewport:
        reducedMotion === "reduce"
          ? { width: 375, height: 812 }
          : { width: 1366, height: 768 },
      reducedMotion,
    });
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(process.env.SITE_URL || "http://localhost:3000");
    const click = async (selector) => page.locator(selector).first().click();
    if (reducedMotion === "no-preference") {
      await page.waitForSelector(".webgl.ready");
      await page.getByLabel("Prepare Pizza").click();
      await page.locator(".copy h2").getByText("Hot Pepperoni").waitFor();
      await page.mouse.wheel(0, -600);
      await page.locator(".copy h2").getByText("Fire the crust").waitFor();
      assert.equal((await page.locator(".stage").boundingBox()).y, 0);
    } else {
      await page.getByLabel("Prepare Pizza").click();
      await page.locator(".copy h2").getByText("Hot Pepperoni").waitFor();
      assert.equal(await page.locator("canvas").count(), 0);
    }
    await click(".copy a");
    await page.getByLabel("Search dishes").fill("mint spark");
    assert.equal(await page.locator("#menu article").count(), 1);
    await click("#menu article .outline");
    await page.reload();
    await click(".floating");
    await page.getByLabel("Increase").click();
    assert.match(await page.locator("dialog").innerText(), /287/);
    await page.getByText("Demo checkout").click();
    await page.getByText("Place Order").click();
    assert.ok(await page.locator("dialog input:invalid").count());
    for (let [i, v] of ["Sample", "1234567890", "Sample street"].entries())
      await page.locator("dialog input").nth(i).fill(v);
    await page.getByText("Place Order").click();
    await page.getByText("Demo complete").waitFor();
    await page.getByText("Done", { exact: true }).click();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(reducedMotion, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}

