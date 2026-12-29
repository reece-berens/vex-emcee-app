/**
 * The app's mark: the loading overlay's red and blue checker, held still at 45°.
 * Drawn by the home screen icon and the link preview image.
 */

export const MARK_RED = "#ff0035"; // --gradient-red
export const MARK_BLUE = "#0a84ff"; // --gradient-blue
export const MARK_BACKGROUND = "#222228"; // --text-color

// Four 4x4 blocks on a 20x20 grid with a 2px gap, red on one diagonal, as in LoadingOverlay
const BLOCKS = [
	{ x: 5, y: 5, color: MARK_RED },
	{ x: 11, y: 5, color: MARK_BLUE },
	{ x: 5, y: 11, color: MARK_BLUE },
	{ x: 11, y: 11, color: MARK_RED },
];

// The overlay's lit pixels at 45°, found the same way its frames are
const PIXELS = (() => {
	const rad = (-45 * Math.PI) / 180;
	const cos = Math.cos(rad);
	const sin = Math.sin(rad);
	const lit: { x: number; y: number; color: string }[] = [];
	for (let y = 0; y < 20; y++) {
		for (let x = 0; x < 20; x++) {
			const rx = cos * (x + 0.5 - 10) - sin * (y + 0.5 - 10) + 10;
			const ry = sin * (x + 0.5 - 10) + cos * (y + 0.5 - 10) + 10;
			const block = BLOCKS.find((b) => rx >= b.x && rx < b.x + 4 && ry >= b.y && ry < b.y + 4);
			if (block) lit.push({ x, y, color: block.color });
		}
	}
	return lit;
})();

/**
 * The pixel mark as an SVG.
 * Props:
 * - size: width and height in px
 * - scale: how large the mark is inside the box (1 fills the 20x20 grid)
 */
export function MarkPixels({ size, scale = 1 }: { size: number; scale?: number }) {
	const span = 20 / scale;
	const start = 10 - span / 2;

	return (
		<svg
			width={size}
			height={size}
			viewBox={`${start} ${start} ${span} ${span}`}
			xmlns="http://www.w3.org/2000/svg"
		>
			{PIXELS.map((p) => (
				<rect
					key={`${p.x}-${p.y}`}
					x={p.x + 0.125}
					y={p.y + 0.125}
					width={0.75}
					height={0.75}
					fill={p.color}
				/>
			))}
		</svg>
	);
}
