/**
 * Root Layout
 *
 * The top-level layout component that wraps all pages in the app.
 * This is a Next.js App Router convention - layout.tsx in the app directory
 * wraps all pages and nested layouts.
 *
 * Structure:
 * - Imports global CSS (applied to entire app)
 * - Sets up AppWrapper which provides global context
 * - Renders BottomNav as the footer (passed as prop to stay outside scroll area)
 *
 * Note: This is a Server Component by default, but AppWrapper is a Client Component
 * so the children will be rendered on the client side.
 */

import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import BottomNav from "./components/BottomNav";
import AppWrapper from "./components/AppWrapper";
import { Sora } from "next/font/google";
import { SITE_DESCRIPTION } from "./lib/site";

// Sora is a variable font, so one file covers every weight the app uses
const sora = Sora({
	subsets: ["latin"],
	variable: "--font-sora",
});

/** Next.js metadata - used for <title> and <meta> tags */
export const metadata: Metadata = {
	// Shared links need the preview image's full address
	metadataBase: new URL("https://vex-emcee.vercel.app"),
	title: "VEX Emcee",
	description: SITE_DESCRIPTION,
	openGraph: {
		title: "VEX Emcee",
		description: SITE_DESCRIPTION,
		type: "website",
	},
	twitter: { card: "summary_large_image" },
	// From the home screen the app draws under the status bar itself, so iOS adds no bar of its own
	appleWebApp: {
		capable: true,
		title: "VEX Emcee",
		statusBarStyle: "black-translucent",
	},
	// Next writes the generic mobile-web-app-capable tag; older iOS only applies the status bar style with Apple's
	other: { "apple-mobile-web-app-capable": "yes" },
};

/** Edge to edge, with the safe-area padding in globals.css keeping content clear of the notch and home indicator */
export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
};

/**
 * @param props.children - Page content (from page.tsx files)
 */
export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html
			lang="en"
			className={sora.variable}
		>
			<body className="layout">
				{/* AppWrapper provides global state context
				    Footer is passed as prop so it renders outside the scroll area */}
				<AppWrapper footer={<BottomNav />}>{children}</AppWrapper>
			</body>
		</html>
	);
}
