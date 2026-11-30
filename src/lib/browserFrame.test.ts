import { describe, expect, it, vi } from "vitest";
import {
	BROWSER_FRAME_CHROME_FRACTION,
	BROWSER_FRAME_COLORS,
	drawBrowserFrameChrome,
	getBrowserFrameInsets,
} from "./browserFrame";

function createRecordingGraphics() {
	const calls: Array<{ op: string; args: unknown[] }> = [];
	const record = (op: string) =>
		vi.fn((...args: unknown[]) => {
			calls.push({ op, args });
			return graphics;
		});
	const graphics = {
		clear: record("clear"),
		moveTo: record("moveTo"),
		lineTo: record("lineTo"),
		arcTo: record("arcTo"),
		closePath: record("closePath"),
		circle: record("circle"),
		fill: record("fill"),
	};
	return { graphics, calls };
}

describe("getBrowserFrameInsets", () => {
	it("returns no insets when the browser frame is off or unset", () => {
		expect(getBrowserFrameInsets(false, BROWSER_FRAME_CHROME_FRACTION)).toBeNull();
		expect(getBrowserFrameInsets(undefined, BROWSER_FRAME_CHROME_FRACTION)).toBeNull();
	});

	it("reserves a top chrome band of the given height only when enabled", () => {
		expect(getBrowserFrameInsets(true, 0.2)).toEqual({
			top: 0.2,
			right: 0,
			bottom: 0,
			left: 0,
		});
	});
});

describe("drawBrowserFrameChrome", () => {
	it("draws nothing for an empty rect", () => {
		const { graphics, calls } = createRecordingGraphics();
		drawBrowserFrameChrome(graphics as never, { x: 0, y: 0, width: 0, height: 40 });
		expect(calls.map((c) => c.op)).toEqual(["clear"]);
	});

	it("rounds only the top corners so the bottom edge stays square", () => {
		const { graphics, calls } = createRecordingGraphics();
		drawBrowserFrameChrome(graphics as never, { x: 10, y: 20, width: 400, height: 50 });

		const arcs = calls.filter((c) => c.op === "arcTo");
		expect(arcs).toHaveLength(2);
		for (const arc of arcs) {
			expect(arc.args[1]).toBe(20);
			expect(arc.args[3]).toBeLessThanOrEqual(20 + 20);
		}
	});

	it("draws the chrome band and three dots in red, yellow, green order", () => {
		const { graphics, calls } = createRecordingGraphics();
		drawBrowserFrameChrome(graphics as never, { x: 10, y: 20, width: 400, height: 50 });

		const circles = calls.filter((c) => c.op === "circle");
		expect(circles).toHaveLength(3);
		expect(circles.map((c) => c.args[0] as number)).toEqual(
			[...circles.map((c) => c.args[0] as number)].sort((a, b) => a - b),
		);

		const fillColors = calls.filter((c) => c.op === "fill").map((c) => c.args[0]);
		expect(fillColors).toEqual([
			{ color: BROWSER_FRAME_COLORS.chrome },
			{ color: BROWSER_FRAME_COLORS.close },
			{ color: BROWSER_FRAME_COLORS.minimize },
			{ color: BROWSER_FRAME_COLORS.maximize },
		]);
	});
});
