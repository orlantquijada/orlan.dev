import { expect, test } from "@playwright/test";

const DEDUPED_URL = /\/notes\?tags=css$/u;
const CSS_SELECTED_URL = /tags=css/u;
const MULTI_SELECTED_URL = /tags=js%2Csnippets%2Ctypescript$/u;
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
	const grid = page.getByRole("button", { name: "Grid view" });
	await expect(grid).toHaveAttribute("aria-pressed", "false");
	await grid.click();
	await expect(grid).toHaveAttribute("aria-pressed", "true");

	await page.reload();
	// The first frame may land after reload() resolves, so poll for it.
	await expect
		.poll(() => page.evaluate(() => (window as FirstFrame).firstFrameView))
		.toBe("grid");
	await expect(grid).toHaveAttribute("aria-pressed", "true");
	await expect(page.locator("main a[href='/notes/choice']")).toHaveCSS(
		"break-inside",
		"avoid"
	);

	await page.getByRole("button", { name: "List view" }).click();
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
	// Only matching notes stay in the masonry.
	await expect(page.locator("main a[href^='/notes/']").first()).toHaveText(
		AUTO_FILL_TITLE
	);
	await expect(page.locator("main a[href='/notes/choice']")).toHaveCount(0);
});

for (const width of [1440, 390]) {
	test(`three selected tags render as separate pills at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ height: 900, width });
		await page.goto("/notes");
		const tags = page.locator('[data-tags-ready="true"]');
		await tags.getByRole("button", { exact: true, name: "js" }).click();
		await tags.getByRole("button", { exact: true, name: "snippets" }).click();
		await tags.getByRole("button", { exact: true, name: "typescript" }).click();
		await expect(page).toHaveURL(MULTI_SELECTED_URL);
		// Only notes with every selected tag remain.
		await expect(page.locator("main a[href^='/notes/']")).toHaveCount(3);

		const pills = tags.getByRole("button", { pressed: true });
		await expect(pills).toHaveCount(3);
		// Wait for the layout glide to settle, then check that no pill overlaps or
		// covers the next one.
		await expect
			.poll(() =>
				pills.evaluateAll((buttons) => {
					const boxes = buttons.map((b) => b.getBoundingClientRect());
					const apart = boxes.every((box, i) => {
						const next = boxes[i + 1];
						return !next || box.right <= next.left || box.bottom <= next.top;
					});
					const uncovered = buttons.every((button, i) => {
						const box = boxes[i] as DOMRect;
						const y = box.top + box.height / 2;
						return [box.left + 2, box.right - 2].every((x) =>
							button.contains(document.elementFromPoint(x, y))
						);
					});
					return apart && uncovered;
				})
			)
			.toBe(true);
		await Promise.all(
			(await pills.all()).map((pill) =>
				expect(pill).toBeInViewport({ ratio: 1 })
			)
		);
	});
}
