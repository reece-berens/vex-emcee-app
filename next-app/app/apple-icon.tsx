/**
 * Home screen icon for iPhones. iOS rounds the corners itself, so this is a full square.
 */

import { ImageResponse } from "next/og";
import { MARK_BACKGROUND, MarkPixels } from "./lib/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
	return new ImageResponse(
		(
			<div style={{ width: "100%", height: "100%", display: "flex", background: MARK_BACKGROUND }}>
				<MarkPixels
					size={180}
					scale={0.85}
				/>
			</div>
		),
		size,
	);
}
