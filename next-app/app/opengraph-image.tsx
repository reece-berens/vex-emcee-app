/**
 * Link preview image: the pixel mark, the app name and the description on dark.
 * ImageResponse can't use next/font, so Sora is read from assets/fonts.
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_BACKGROUND, MarkPixels } from "./lib/mark";
import { SITE_DESCRIPTION } from "./lib/site";

export const alt = `VEX Emcee. ${SITE_DESCRIPTION}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
	const fonts = join(process.cwd(), "assets/fonts");
	const [regular, bold] = await Promise.all([
		readFile(join(fonts, "Sora-Regular.ttf")),
		readFile(join(fonts, "Sora-Bold.ttf")),
	]);

	return new ImageResponse(
		(
			<div
				style={{
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					gap: 72,
					padding: "0 90px",
					background: MARK_BACKGROUND,
					fontFamily: "Sora",
				}}
			>
				<MarkPixels
					size={300}
					scale={20 / 15.2}
				/>
				<div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
					<div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em", color: "#faf8f5" }}>
						VEX Emcee
					</div>
					<div style={{ fontSize: 34, lineHeight: 1.35, color: "#d9d4cc" }}>{SITE_DESCRIPTION}</div>
				</div>
			</div>
		),
		{
			...size,
			fonts: [
				{ name: "Sora", data: regular, weight: 400, style: "normal" },
				{ name: "Sora", data: bold, weight: 700, style: "normal" },
			],
		},
	);
}
