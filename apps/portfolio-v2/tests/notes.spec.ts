import { expect, test } from "@playwright/test";

const DEDUPED_URL = /\/notes\?tags=css$/u;
const CSS_SELECTED_URL = /tags=css/u;
const WORK_URL = /\/work/u;
const NOTES_URL = /\/notes$/u;
const AUTO_FILL_TITLE = /auto-fill vs auto-fit/u;

test("draft notes have no public route while published notes remain reachable", async ({
	page,
	request,
}) => {
	expect((await request.get("/notes/command-line/")).status()).toBe(404);
	await page.goto("/notes/choice/");
	await expect(
		page.getByRole("heading", { level: 1, name: "Choice" })
	).toBeVisible();
});

test("copy code returns exactly the rendered text, not HTML entities", async ({
	context,
	page,
}) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.goto("/notes/choice/");
	const copy = page.getByRole("button", { name: "Copy code" }).first();
	await page.locator(".root astro-island:not([ssr])").first().waitFor();
	const expected =
		'const value = "<tag> & \'single\'";\nif (value < "z") console.log(value);\n';
	const pre = page.locator(".root pre").first();
	await pre.evaluate((element) => {
		element.innerHTML =
			"<code><span>const value = &quot;&lt;tag&gt; &amp; 'single'&quot;;</span>\n<span>if (value &lt; &quot;z&quot;) console.log(value);</span>\n</code>";
	});
	await expect(pre).toHaveText(expected);
	await copy.click();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
		expected
	);
});

test("tag deep links dedupe repeated tags", async ({ page }) => {
	await page.goto("/notes?tags=css,css");
	await expect(page).toHaveURL(DEDUPED_URL);
	await expect(
		page.getByRole("button", { exact: true, name: "css", pressed: true })
	).toHaveCount(1);
});

test("returning to notes via client navigation hydrates without errors", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => {
		if (message.type() === "error") {
			errors.push(message.text());
		}
	});
	// Astro clears ssr before React finishes remounting the tag buttons.
	const cssTag = page
		.locator(
			'astro-island[component-url*="NotesWrapper"]:not([ssr]) [data-tags-ready="true"]'
		)
		.getByRole("button", { exact: true, name: "css" });
	await page.goto("/notes");
	await cssTag.click();
	await expect(page).toHaveURL(CSS_SELECTED_URL);
	await page.locator("footer a[href^='/work']").first().click();
	await expect(page).toHaveURL(WORK_URL);
	await page.locator("footer a[href='/notes']").first().click();
	await expect(page).toHaveURL(NOTES_URL);
	await expect(cssTag).toHaveAttribute("aria-pressed", "false");
	expect(errors).toEqual([]);
});

type FirstFrame = Window & { firstFrameView?: string | undefined };

test("the notes view toggle persists across reloads without a flash", async ({
	page,
}) => {
	// Record the view at the first frame, before any module script runs.
	await page.addInitScript(() => {
		requestAnimationFrame(() => {
			(window as FirstFrame).firstFrameView =
				document.documentElement.dataset.notesView;
		});
	});
	await page.goto("/notes");
	const grid = page.getByRole("button", { name: "Grid" });
	await expect(grid).toHaveAttribute("aria-pressed", "false");
	await grid.click();
	await expect(grid).toHaveAttribute("aria-pressed", "true");

	await page.reload();
	expect(await page.evaluate(() => (window as FirstFrame).firstFrameView)).toBe(
		"grid"
	);
	await expect(grid).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator("main a[href='/notes/choice']")).toHaveCSS(
		"break-inside",
		"avoid"
	);

	await page.getByRole("button", { name: "List" }).click();
	await page.reload();
	await expect(page.locator("html")).toHaveAttribute("data-notes-view", "list");
});

test("tag filters still work in the grid view", async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem("notes-view", "grid"));
	await page.goto("/notes");
	await expect(page.locator("html")).toHaveAttribute("data-notes-view", "grid");
	await page
		.locator('[data-tags-ready="true"]')
		.getByRole("button", { exact: true, name: "css" })
		.click();
	await expect(page).toHaveURL(CSS_SELECTED_URL);
	// Matching notes move to the top of the masonry.
	await expect(page.locator("main a[href^='/notes/']").first()).toHaveText(
		AUTO_FILL_TITLE
	);
});
