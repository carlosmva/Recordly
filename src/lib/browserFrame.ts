import type { Graphics } from "pixi.js";

/** Default chrome band height as a fraction of the full framed height (chrome + screen). */
export const BROWSER_FRAME_CHROME_FRACTION = 0.09;

/** Allowed range for the user-set chrome height, as a fraction of the framed height. */
export const BROWSER_FRAME_HEIGHT_RANGE = { min: 0.04, max: 0.25 } as const;

/** The chrome bottom tucks this fraction of its height under the screen to avoid a seam gap. */
const SEAM_OVERLAP_FRACTION = 0.1;

export const BROWSER_FRAME_COLORS = {
	chrome: 0x5bc0eb,
	close: 0xff6b6b,
	minimize: 0xffd93d,
	maximize: 0x6bcb77,
} as const;

export interface BrowserFrameRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Frame insets for `computePaddedLayout`; `null` keeps the plain screen layout. */
export function getBrowserFrameInsets(
	enabled: boolean | undefined,
	chromeFraction: number = BROWSER_FRAME_CHROME_FRACTION,
) {
	return enabled ? { top: chromeFraction, right: 0, bottom: 0, left: 0 } : null;
}

/**
 * Kindergarten-style window chrome: a fat sky-blue band with three big
 * primary-colored dots. There is no address bar or tab text. Only the top
 * corners are rounded. The bottom edge is square and tucks under the screen
 * rect, which covers the overlap.
 */
export function drawBrowserFrameChrome(graphics: Graphics, rect: BrowserFrameRect): void {
	graphics.clear();
	if (rect.width <= 0 || rect.height <= 0) return;

	const radius = Math.min(rect.height * 0.5, rect.width * 0.05);
	const left = rect.x;
	const top = rect.y;
	const right = rect.x + rect.width;
	const bottom = rect.y + rect.height * (1 + SEAM_OVERLAP_FRACTION);
	graphics.moveTo(left, bottom);
	graphics.lineTo(left, top + radius);
	graphics.arcTo(left, top, left + radius, top, radius);
	graphics.lineTo(right - radius, top);
	graphics.arcTo(right, top, right, top + radius, radius);
	graphics.lineTo(right, bottom);
	graphics.closePath();
	graphics.fill({ color: BROWSER_FRAME_COLORS.chrome });

	const dotRadius = rect.height * 0.18;
	const centerY = rect.y + rect.height * 0.5;
	const spacing = dotRadius * 3.2;
	const firstCenterX = rect.x + rect.height * 0.5;
	const dotColors = [
		BROWSER_FRAME_COLORS.close,
		BROWSER_FRAME_COLORS.minimize,
		BROWSER_FRAME_COLORS.maximize,
	] as const;
	for (const [index, color] of dotColors.entries()) {
		graphics.circle(firstCenterX + index * spacing, centerY, dotRadius);
		graphics.fill({ color });
	}
}
