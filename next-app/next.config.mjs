/** @type {import('next').NextConfig} */
const nextConfig = {
	experimental: {
		// Keep globals.css before page and component styles in production, the same order as in dev
		cssChunking: "strict",
	},
};

export default nextConfig;
