/**
 * Header Component
 *
 * A fixed header that appears as the user scrolls down, in two steps:
 *
 * 1. Title - fades in first (scrollY 28-30px)
 *    - Gives early indication of what page you're on
 *
 * 2. Frosted background - fades in second (scrollY 48-64px)
 *    - Drawn by .layout-header::before, behind the same title
 *
 * There is only one title, so it can't land a pixel off from a second copy.
 *
 * Props:
 * @param {number} scrollY - Current scroll position from AppWrapper
 */

import type { CSSProperties } from "react";
import { usePageTitle } from "./AppWrapper";

export default function Header({ scrollY }: { scrollY: number }) {
	// Get dynamic page title from context
	const title = usePageTitle();

	// Title: starts fading in at 28px, fully visible at 30px
	const titleOpacity = Math.min(Math.max((scrollY - 28) / 2, 0), 1);
	// Background: starts fading in at 48px, fully visible at 64px
	const backgroundOpacity = Math.min(Math.max((scrollY - 48) / 16, 0), 1);

	return (
		// A copy of the page's own title, so screen readers skip it
		<header
			className="layout-header"
			style={{ "--header-bg": backgroundOpacity } as CSSProperties}
			aria-hidden="true"
		>
			<div
				className="text-bold text-base"
				style={{ opacity: titleOpacity }}
			>
				{title}
			</div>
		</header>
	);
}
