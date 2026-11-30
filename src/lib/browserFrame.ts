import type { Graphics } from "pixi.js";

/** Chrome band height as a fraction of the full framed height (chrome + screen). */
export const BROWSER_FRAME_CHROME_FRACTION = 0.09;

export const BROWSER_FRAME_INSETS = {
	top: BROWSER_FRAME_CHROME_FRACTION,
	right: 0,
	bottom: 0,
	left: 0,
} as const;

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

/** Frame insets to pass to `computePaddedLayout`; `null` keeps the plain screen layout. */
export function getBrowserFrameInsets(enabled: boolean | undefined) {
	return enabled ? BROWSER_FRAME_INSETS : null;
}

/**
 * Kindergarten-style window chrome: a fat rounded sky-blue band with three big
 * primary-colored dots. There is no address bar or tab text. Drawn to sit
 * directly above the screen rect, with its bottom edge tucked under the screen
 * so the screen covers the overlap.
 */
export function drawBrowserFrameChrome(graphics: Graphics, rect: BrowserFrameRect): void {
	graphics.clear();
	if (rect.width <= 0 || rect.height <= 0) return;

	const radius = Math.min(rect.height * 0.5, rect.width * 0.05);
	graphics.roundRect(rect.x, rect.y, rect.width, rect.height + radius, radius);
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
