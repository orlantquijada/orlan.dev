import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

type Box = {
	height: number;
	name: string;
	width: number;
	x: number;
	y: number;
};

// Money Manager is a 540x1170 phone recording: the narrowest player on the site.
async function openMoneyManager(page: Page) {
	await page.goto("/");
	const trigger = page.getByRole("button", { name: "Open Money Manager demo" });
	await trigger.scrollIntoViewIfNeeded();
	await page
		.locator('astro-island[component-url*="ImageLightbox"]:not([ssr])')
		.waitFor();
	await trigger.focus();
	await page.keyboard.press("Enter");
	const dialog = page.getByRole("dialog", { name: "Side project demos" });
	const video = dialog.getByLabel("Money Manager demo");
	await expect(video).toBeVisible();
	// Measure after the open animation (the media scales in from 0.97).
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter(
					(a) => a.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY
				)
				.map((a) => a.finished)
		)
	);
	return { dialog, player: video.locator("..") };
}

// Every visible control in the bar, the lifted time readout included.
function controlBoxes(page: Page) {
	return page
		.getByRole("dialog")
		.getByRole("slider", { name: "Seek" })
		.locator("..")
		.locator(":scope > button, :scope > [role=slider]")
		.evaluateAll((elements) =>
			elements
				.filter((element) => getComputedStyle(element).display !== "none")
				.map((element) => {
					const { height, width, x, y } = element.getBoundingClientRect();
					return {
						height,
						name: element.getAttribute("aria-label") ?? "",
						width,
						x,
						y,
					};
				})
		);
}

function overlaps(a: Box, b: Box) {
	const gap = 0.5;
	return (
		a.x + a.width > b.x + gap &&
		b.x + b.width > a.x + gap &&
		a.y + a.height > b.y + gap &&
		b.y + b.height > a.y + gap
	);
}

async function expectFits(page: Page, playerWidth: number, minTarget: number) {
	const { player } = await openMoneyManager(page);
	await player.evaluate((el, width) => {
		el.style.width = `${width}px`;
	}, playerWidth);
	const root = await player.boundingBox();
	expect(root?.width).toBeCloseTo(playerWidth, 0);
	// Portrait stays portrait at any width.
	expect(root?.height ?? 0).toBeGreaterThan(playerWidth * 2);

	const boxes = await controlBoxes(page);
	const names = boxes.map((box) => box.name);
	expect(names).toContain("Seek");
	expect(names).toContain("Enter fullscreen");
	expect(names.some((name) => name.includes("elapsed time"))).toBe(true);
	expect(names.some((name) => name === "Mute" || name === "Unmute")).toBe(true);

	for (const [i, a] of boxes.entries()) {
		// Inside the player, so nothing is clipped.
		expect(a.x).toBeGreaterThanOrEqual(root?.x ?? 0);
		expect(a.y).toBeGreaterThanOrEqual(root?.y ?? 0);
		expect(a.x + a.width).toBeLessThanOrEqual((root?.x ?? 0) + playerWidth);
		expect(a.height, a.name).toBeGreaterThanOrEqual(minTarget);
		if (a.name !== "Seek") {
			expect(a.width, a.name).toBeGreaterThanOrEqual(minTarget);
		}
		for (const b of boxes.slice(i + 1)) {
			expect(overlaps(a, b), `${a.name} overlaps ${b.name}`).toBe(false);
		}
	}
	const scrubber = boxes.find((box) => box.name === "Seek");
	expect(scrubber?.width).toBeGreaterThanOrEqual(120);
	return names;
}

test.describe("touch", () => {
	test.use({
		hasTouch: true,
		isMobile: true,
		viewport: { height: 844, width: 390 },
	});

	test("the portrait lightbox player is phone-narrow", async ({ page }) => {
		const { player } = await openMoneyManager(page);
		const box = await player.boundingBox();
		expect(box?.width).toBeLessThanOrEqual(352);
	});

	for (const width of [350, 335, 320]) {
		test(`controls fit a ${width}px player with 44px targets`, async ({
			page,
		}) => {
			const names = await expectFits(page, width, 44);
			// Picture-in-picture is the first to go on touch.
			expect(names.includes("Enter picture-in-picture")).toBe(width >= 340);
		});
	}
});

test.describe("mouse", () => {
	test.use({ viewport: { height: 900, width: 1440 } });

	test("the portrait lightbox player is about 350px wide", async ({ page }) => {
		const { player } = await openMoneyManager(page);
		const box = await player.boundingBox();
		expect(box?.width).toBeLessThanOrEqual(360);
	});

	for (const width of [350, 320]) {
		test(`controls fit a ${width}px player`, async ({ page }) => {
			const names = await expectFits(page, width, 24);
			expect(names).toContain("Enter picture-in-picture");
		});
	}
});
