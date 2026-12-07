import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

const playButtonName = /^(?:Play|Pause) video$/u;
const fiveSecondsText = /^5 seconds of \d+ seconds$/u;
const midPreview = /^0:1\d$/u;
const pipName = /picture-in-picture/u;
const readoutName = /(?:elapsed|remaining) time/u;
const elapsedName = /^\d+:\d\d \/ 0:28, elapsed time\. Show remaining time$/u;
const elapsedText = /^\d+:\d\d \/ 0:28$/u;
const remainingName =
	/^-\d\d:\d\ds, remaining time of 0:28\. Show elapsed time$/u;
const remainingText = /^-\d\d:\d\ds$/u;
const elapsedPrefix = /elapsed time\./u;

async function openGallery(page: Page, autoplays = true) {
	await page.goto("/work");
	await page
		.locator('astro-island[component-url*="ImageLightbox"]:not([ssr])')
		.first()
		.waitFor();
	await page.getByRole("button", { name: "Watch demos" }).click();
	const dialog = page.getByRole("dialog", { name: "Spaceduck gallery" });
	const video = dialog.locator("video");
	const slider = dialog.getByRole("slider", { name: "Seek" });
	// Metadata gives the slider its range.
	await expect(slider).not.toHaveAttribute("aria-valuemax", "0");
	await expect(
		dialog.getByRole("button", { name: playButtonName })
	).toHaveAccessibleName(autoplays ? "Pause video" : "Play video");
	return { dialog, slider, video };
}

const currentTime = (video: Locator) =>
	video.evaluate((v: HTMLVideoElement) => v.currentTime);
const isPaused = (video: Locator) =>
	video.evaluate((v: HTMLVideoElement) => v.paused);

// From the keyboard: an idle-hidden bar ignores the pointer until it moves,
// and a slow runner can hide it between Playwright's hover and click.
async function pause(dialog: Locator, video: Locator) {
	await dialog.getByRole("button", { name: "Pause video" }).press("Enter");
	await expect.poll(() => isPaused(video)).toBe(true);
}

test("gallery video autoplays and the play button toggles it", async ({
	page,
}) => {
	const { dialog, video } = await openGallery(page);
	await expect.poll(() => isPaused(video)).toBe(false);
	await dialog.getByRole("button", { name: "Pause video" }).click();
	await expect.poll(() => isPaused(video)).toBe(true);
	await dialog.getByRole("button", { name: "Play video" }).click();
	await expect.poll(() => isPaused(video)).toBe(false);
});

test("keyboard shortcuts drive the focused player", async ({ page }) => {
	const { dialog, slider, video } = await openGallery(page);
	await pause(dialog, video);
	const play = dialog.getByRole("button", { name: "Play video" });
	await play.focus();

	await page.keyboard.press("k");
	await expect.poll(() => isPaused(video)).toBe(false);
	await page.keyboard.press("k");
	await expect.poll(() => isPaused(video)).toBe(true);

	await page.keyboard.press("5");
	const duration = await video.evaluate((v: HTMLVideoElement) => v.duration);
	expect(await currentTime(video)).toBeCloseTo(duration / 2, 1);
	await page.keyboard.press("l");
	expect(await currentTime(video)).toBeCloseTo(duration / 2 + 10, 1);
	await page.keyboard.press("j");
	await page.keyboard.press("j");
	expect(await currentTime(video)).toBeCloseTo(duration / 2 - 10, 1);
	await page.keyboard.press(".");
	expect(await currentTime(video)).toBeCloseTo(duration / 2 - 9.96, 2);

	// Lowering the volume keeps a muted video muted.
	await page.keyboard.press("ArrowDown");
	expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);

	await page.keyboard.press("m");
	await expect(dialog.getByRole("button", { name: "Mute" })).toBeVisible();
	expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(false);
	await page.keyboard.press("ArrowDown");
	expect(await video.evaluate((v: HTMLVideoElement) => v.volume)).toBeCloseTo(
		0.8
	);

	// The slider owns the arrows while focused; elsewhere they page the gallery.
	await slider.focus();
	await page.keyboard.press("Home");
	await page.keyboard.press("ArrowRight");
	expect(await currentTime(video)).toBeCloseTo(5, 1);
	await expect(slider).toHaveAttribute("aria-valuenow", "5");
	await expect(slider).toHaveAttribute("aria-valuetext", fiveSecondsText);
	await expect(dialog.getByRole("status")).toHaveText("1 of 12");

	await play.focus();
	await page.keyboard.press("ArrowRight");
	await expect(dialog.getByRole("status")).toHaveText("2 of 12");
});

test("clicking and dragging the scrubber seeks", async ({ page }) => {
	const { dialog, slider, video } = await openGallery(page);
	const duration = await video.evaluate((v: HTMLVideoElement) => v.duration);
	const box = await slider.boundingBox();
	if (!box) {
		throw new Error("no slider box");
	}
	const y = box.y + box.height / 2;

	// A click while playing seeks and playback carries on.
	await page.mouse.click(box.x + box.width * 0.5, y);
	expect(await currentTime(video)).toBeCloseTo(duration * 0.5, 0);
	await expect.poll(() => isPaused(video)).toBe(false);

	// The pointer is captured, so the drag keeps seeking past the slider.
	await pause(dialog, video);
	await page.mouse.move(box.x + box.width * 0.2, y);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width * 0.7, y + 60, { steps: 5 });
	expect(await currentTime(video)).toBeCloseTo(duration * 0.7, 0);
	await page.mouse.up();
	await expect.poll(() => isPaused(video)).toBe(true);
});

test("the scrubber previews the time under the pointer", async ({ page }) => {
	const { slider } = await openGallery(page);
	const box = await slider.boundingBox();
	if (!box) {
		throw new Error("no slider box");
	}
	await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2);
	await expect(slider.locator("span[aria-hidden]")).toHaveText(midPreview);
});

test("controls hide while playing idle and come back on movement", async ({
	page,
}) => {
	const { dialog, video } = await openGallery(page);
	const bar = dialog.getByRole("slider", { name: "Seek" }).locator("..");
	const box = await video.boundingBox();
	if (!box) {
		throw new Error("no video box");
	}
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await expect(bar).toHaveCSS("opacity", "1");
	await expect(bar).toHaveCSS("opacity", "0", { timeout: 5000 });
	await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2);
	await expect(bar).toHaveCSS("opacity", "1");

	// Paused controls never hide. (Paused on the element, so no focus or
	// pointer activity keeps them up instead.)
	await video.evaluate((v: HTMLVideoElement) => v.pause());
	await expect.poll(() => isPaused(video)).toBe(true);
	await page.waitForTimeout(3000);
	await expect(bar).toHaveCSS("opacity", "1");
});

test("picture-in-picture shows only where the API exists", async ({ page }) => {
	const { dialog } = await openGallery(page);
	await expect(
		dialog.getByRole("button", { name: "Enter picture-in-picture" })
	).toBeVisible();

	await page.addInitScript(() => {
		Object.defineProperty(Document.prototype, "pictureInPictureEnabled", {
			get: () => false,
		});
	});
	const reloaded = await openGallery(page);
	await expect(
		reloaded.dialog.getByRole("button", { name: "Pause video" })
	).toBeVisible();
	await expect(
		reloaded.dialog.getByRole("button", { name: pipName })
	).toHaveCount(0);
});

test("reduced motion: gallery video does not autoplay", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	const { dialog, video } = await openGallery(page, false);
	await expect(
		dialog.getByRole("button", { name: "Play video" })
	).toBeVisible();
	expect(await isPaused(video)).toBe(true);
});

test("the time readout switches modes and remembers the choice", async ({
	page,
}) => {
	const { dialog } = await openGallery(page);
	const readout = dialog.getByRole("button", { name: readoutName });
	await expect(readout).toHaveAccessibleName(elapsedName);
	await expect(readout).toHaveText(elapsedText);

	await readout.click();
	await expect(readout).toHaveAccessibleName(remainingName);
	await expect(readout).toHaveText(remainingText);

	const after = await openGallery(page);
	await expect(
		after.dialog.getByRole("button", { name: readoutName })
	).toHaveText(remainingText);
});

test("modal player opens paused, closes with Esc, the X and the backdrop", async ({
	page,
}) => {
	await page.goto("/");
	await page
		.locator('astro-island[component-url*="VideoPreviewDialog"]:not([ssr])')
		.first()
		.waitFor();
	const trigger = page.getByRole("button", { name: "AI assistant" });
	const dialog = page.getByRole("dialog", {
		name: "AI assistant video preview",
	});

	await trigger.focus();
	await page.keyboard.press("Enter");
	const video = dialog.getByLabel("Spaceduck AI assistant demo");
	await expect(
		dialog.getByRole("button", { name: "Play video" })
	).toBeFocused();
	await expect(
		dialog.getByRole("button", { name: elapsedPrefix })
	).toBeVisible();
	await page.keyboard.press("Space");
	await expect.poll(() => isPaused(video)).toBe(false);
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();

	await trigger.click();
	await dialog.getByRole("button", { name: "Close video" }).click();
	await expect(dialog).toBeHidden();

	await trigger.click();
	await expect(dialog).toBeVisible();
	await page.mouse.click(10, 10);
	await expect(dialog).toBeHidden();
});
