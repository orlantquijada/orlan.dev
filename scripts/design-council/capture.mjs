import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const [repo, output] = process.argv.slice(2).map((value) => resolve(value));
const require = createRequire(join(repo, "apps/portfolio-v2/package.json"));
const { chromium } = require("@playwright/test");

const pages = [
  ["portfolio-v2", 4401, "home", "/"],
  ["portfolio-v2", 4401, "work", "/work"],
  ["portfolio-v2", 4401, "notes", "/notes"],
  ["portfolio-v2", 4401, "notes-choice", "/notes/choice/"],
  ["daily", 4402, "home", "/"],
  ["daily", 4402, "september", "/september"],
  ["daily", 4402, "september-21", "/september/21"],
];
const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
const style = [
  "*, *::before, *::after {",
  "  animation-duration: 0s !important;",
  "  animation-delay: 0s !important;",
  "  transition: none !important;",
  "  scroll-behavior: auto !important;",
  "}",
].join("\n");

await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  // ponytail: pinned to the locally cached headless shell so rounds use one browser build; bump deliberately.
  executablePath: join(
    homedir(),
    "Library/Caches/ms-playwright/chromium_headless_shell-1255",
    "chrome-headless-shell-mac-arm64/chrome-headless-shell"
  ),
});
const failures = [];
try {
  for (const [app, port, name, path] of pages) {
    for (const [size, viewport] of Object.entries(viewports)) {
      const page = await browser.newPage({
        viewport,
        colorScheme: "light",
        reducedMotion: "reduce",
        timezoneId: "Asia/Manila",
      });
      const file = `${app}-${name}-${size}.png`;
      try {
        const response = await page.goto(`http://127.0.0.1:${port}${path}`, {
          waitUntil: "networkidle",
          timeout: 60_000,
        });
        assert(response?.ok(), `HTTP ${response?.status()} for ${path}`);
        await page.locator("main").first().waitFor();
        await page.addStyleTag({ content: style });
        await page.evaluate(() => {
          for (const image of document.images) {
            image.loading = "eager";
          }
        });
        await page.waitForLoadState("networkidle");
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const video of document.querySelectorAll("video")) {
            video.pause();
          }
        });
        await page.screenshot({
          path: join(output, file),
          fullPage: true,
          animations: "disabled",
        });
        console.log(file);
      } catch (error) {
        failures.push(file);
        console.error(file, error);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}
assert.equal(failures.length, 0, failures.join(", "));
