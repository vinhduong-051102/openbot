import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, type Page } from "playwright-core";

const storybook = process.argv.find((arg) => arg.startsWith("--storybook="))?.slice("--storybook=".length);
assert.ok(storybook, "Pass --storybook=<url> with the URL from bun run storybook.");
const url = new URL("/iframe.html?id=settings-model-profiles--editor&viewMode=story&globals=locale:vi", storybook);
const out = resolve(import.meta.dirname, "../.openbot-build/model-profile-scroll");
const cases: string[] = [];
mkdirSync(out, { recursive: true });

async function checkEditor(page: Page, count: number): Promise<void> {
  await page.goto(url.href, { waitUntil: "commit", timeout: 180_000 });
  const editor = page.locator(".model-profile-editor");
  const frame = page.locator(".settings-modal-scroll-frame");
  const rows = editor.locator(".model-profile-entry-row");
  const create = page.locator(".model-profiles-toolbar button");
  await create.waitFor({ timeout: 180_000 });
  await create.click();
  await editor.getByRole("textbox").first().fill("Scroll test");
  for (let i = 1; i < count; i++) await editor.locator(".model-profile-entries-footer button").click();
  assert.equal(await rows.count(), count);

  // The last addition can move the footer without resizing the scroll viewport.
  await page.locator(".settings-modal-scroll-frame[data-scroll-down]").waitFor({ timeout: 3000 });
  const box = await frame.boundingBox();
  assert.ok(box);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -3000);
  await page.waitForFunction(() => document.querySelector(".settings-modal-content")?.scrollTop === 0);

  const threshold = rows.first().getByRole("spinbutton").first();
  await threshold.click();
  const before = await threshold.inputValue();
  await page.mouse.wheel(0, 3000);
  await page.waitForFunction(
    () => {
      const content = document.querySelector(".settings-modal-content");
      return content && content.scrollHeight - content.clientHeight - content.scrollTop <= 1;
    },
    undefined,
    { timeout: 3000 },
  );
  assert.equal(await threshold.inputValue(), before);
  assert.equal(await frame.evaluate((el) => el.scrollTop), 0);

  // Check visibility before click() can scroll the target into view.
  const footer = editor.locator(".model-profile-editor-footer");
  const rect = await footer.boundingBox();
  assert.ok(rect && rect.y >= box.y && rect.y + rect.height <= box.y + box.height);
  await page.locator(".settings-modal-scroll-frame[data-scroll-up]:not([data-scroll-down])").waitFor();
  if (box.width > 1100) {
    await page.mouse.move(box.x + 32, y);
    await page.mouse.wheel(0, -3000);
    await page.waitForFunction(() => document.querySelector(".settings-modal-content")?.scrollTop === 0);
    await page.mouse.move(box.x + box.width - 32, y);
    await page.mouse.wheel(0, 3000);
    await page.locator(".settings-modal-scroll-frame[data-scroll-up]:not([data-scroll-down])").waitFor();
  }
  await footer.locator("button[type=submit]").click();
  await page.locator(".model-profile-item-actions button").first().click();
  await editor.waitFor();
  assert.equal(await rows.count(), count);
  assert.equal(await threshold.inputValue(), before);
  const picker = rows.first().locator(".model-profile-entry-picker");
  await picker.getByRole("button").first().click();
  await picker.locator('[aria-expanded="true"]').waitFor();
  await page.locator(".provider-model-popover").getByRole("tab").first().press("Escape");
  await picker.locator('[aria-expanded="true"]').waitFor({ state: "hidden" });
  await page.locator(".provider-model-popover").waitFor({ state: "hidden" });
  await footer.getByRole("button").first().focus();
  await page.keyboard.press("Tab");
  assert.ok(
    await footer.locator("button[type=submit]").evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      return button === document.activeElement && bounds.top >= 0 && bounds.bottom <= innerHeight;
    }),
  );
  await footer.getByRole("button").first().click();
  await editor.waitFor({ state: "hidden" });
}

const browser = await chromium.launch();
try {
  for (const viewport of [
    { width: 1920, height: 1000 },
    { width: 900, height: 560 },
  ]) {
    for (const count of [4, 8]) {
      const page = await browser.newPage({ viewport });
      await checkEditor(page, count);
      cases.push(`${viewport.width}x${viewport.height}, ${count} models`);
      await page.close();
    }
  }
} finally {
  const report = JSON.stringify({ passed: cases.length === 4, cases }, null, 2);
  writeFileSync(resolve(out, "report.json"), `${report}\n`);
  process.stdout.write(`${report}\n`);
  await browser.close();
}
