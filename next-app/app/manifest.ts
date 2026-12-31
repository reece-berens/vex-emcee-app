/**
 * Web app manifest, for when the site is added to a home screen.
 */

import type { MetadataRoute } from "next";
import { MARK_BACKGROUND } from "./lib/mark";
import { SITE_DESCRIPTION } from "./lib/site";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "VEX Emcee",
		short_name: "VEX Emcee",
		description: SITE_DESCRIPTION,
		start_url: "/",
		display: "standalone",
		background_color: MARK_BACKGROUND,
		theme_color: MARK_BACKGROUND,
		icons: [
			{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
			{ src: "/apple-icon", sizes: "180x180", type: "image/png" },
		],
	};
}
