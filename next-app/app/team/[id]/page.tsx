"use client";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import ServerConnector from "../../serverConnector";
import Accordion from "../../components/Accordion";
import SampleDataNotice from "../../components/SampleDataNotice";
import StatSections from "../../components/StatSections";
import { isFirstEventOfSeason } from "../../lib/statSections";
import styles from "./TeamDetails.module.css";

type Team = VEXEmcee.API.Objects.TeamInfo;

// When there's no team to go to this is an <a> with no href, which loses its link role, so role="link" adds it back
function TeamNavLink({ href, children }: { href: string | null; children: ReactNode }) {
	if (!href) {
		return (
			<a
				className={`btn ${styles.navButton}`}
				role="link"
				aria-disabled="true"
			>
				{children}
			</a>
		);
	}
	return (
		<Link
			className={`btn ${styles.navButton}`}
			href={href}
		>
			{children}
		</Link>
	);
}

export default function TeamDetail() {
	const { id } = useParams<{ id: string }>();
	const [team, setTeam] = useState<Team | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const searchParams = useSearchParams();
	const fromRoute = searchParams.get("from"); // returns "/match/abc" or null
	const fromQuery = fromRoute ? "?from=" + fromRoute : "";
	const prevHref = !loading && team?.PreviousTeamID ? `/team/${team.PreviousTeamID}${fromQuery}` : null;
	const nextHref = !loading && team?.NextTeamID ? `/team/${team.NextTeamID}${fromQuery}` : null;

	useEffect(() => {
		const fetchTeam = async () => {
			const result = await ServerConnector.GetTeamInfo({ TeamID: Number(id) });
			if (result.Success && result.TeamInfo) {
				setTeam(result.TeamInfo);
			} else {
				setError(result.ErrorMessage || "Failed to load team");
			}
			setLoading(false);
		};
		fetchTeam();
	}, [id]);

	// The season section only repeats This Event until the team has played somewhere else
	const thisEvent = team?.Sections.find((s) => s.Name === "This Event");
	const firstEvent = (section: Team["Sections"][number]) =>
		section !== thisEvent && !!thisEvent && isFirstEventOfSeason(thisEvent.Display, section.Display);

	return (
		<div className={styles.page}>
			{/* Sticky top bar with back button */}
			<div className={styles.topBar}>
				<Link
					className={`btn ${styles.backButton}`}
					href={fromRoute || "/teams"}
					aria-label={fromRoute ? "Back to match" : "Back to teams"}
				>
					<svg
						className={styles.backIcon}
						fill="currentColor"
						viewBox="0 0 24 24"
						xmlns="http://www.w3.org/2000/svg"
						aria-hidden="true"
						height="24"
						width="24"
					>
						<path
							clipRule="evenodd"
							fillRule="evenodd"
							d="M7.72 12.53a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 1 1 1.06 1.06L9.31 12l6.97 6.97a.75.75 0 1 1-1.06 1.06l-7.5-7.5Z"
						/>
					</svg>
				</Link>
				<SampleDataNotice placement="inline" />
			</div>

			{/* Scrollable content area */}
			<div className={styles.content}>
				{/* Prev/Next navigation - always visible */}
				<div className={styles.navRow}>
					<TeamNavLink href={prevHref}>
						<svg
							fill="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
							aria-hidden="true"
							height="16"
							width="16"
						>
							<path
								clipRule="evenodd"
								fillRule="evenodd"
								d="M7.72 12.53a.75.75 0 0 1 0-1.06l7.5-7.5a.75.75 0 1 1 1.06 1.06L9.31 12l6.97 6.97a.75.75 0 1 1-1.06 1.06l-7.5-7.5Z"
							/>
						</svg>
						Prev
					</TeamNavLink>
					{loading ? (
						<div className={`${styles.skeleton} ${styles.skeletonTeamNumber}`} />
					) : (
						<span className={styles.navTeamNumber}>{team?.Number}</span>
					)}
					<TeamNavLink href={nextHref}>
						Next
						<svg
							fill="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
							aria-hidden="true"
							height="16"
							width="16"
						>
							<path
								clipRule="evenodd"
								fillRule="evenodd"
								d="M16.28 11.47a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 0 1-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 0 1 1.06-1.06l7.5 7.5Z"
							/>
						</svg>
					</TeamNavLink>
				</div>

				{loading && (
					<>
						<p
							className="sr-only"
							role="status"
						>
							Loading team
						</p>

						{/* Skeleton header */}
						<div className={styles.skeletonHeader}>
							<div className={`${styles.skeleton} ${styles.skeletonName}`} />
							<div className={`${styles.skeleton} ${styles.skeletonLocation}`} />
						</div>

						{/* Skeleton accordion */}
						<div className={styles.skeletonAccordion}>
							<div className={`${styles.skeleton} ${styles.skeletonAccordionHeader}`} />
							{/* Subheader + 2 col */}
							<div className={`${styles.skeleton} ${styles.skeletonSubheader}`} />
							<div className={styles.skeletonStatRow}>
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
							</div>
							{/* Full width */}
							<div className={`${styles.skeleton} ${styles.skeletonStatCardFull}`} />
							{/* Subheader + 3 col */}
							<div className={`${styles.skeleton} ${styles.skeletonSubheader}`} />
							<div className={styles.skeletonStatRowTriple}>
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
							</div>
							{/* Subheader + 2 col */}
							<div className={`${styles.skeleton} ${styles.skeletonSubheader}`} />
							<div className={styles.skeletonStatRow}>
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
								<div className={`${styles.skeleton} ${styles.skeletonStatCard}`} />
							</div>
						</div>
						<div className={styles.skeletonAccordion} />
					</>
				)}

				{error && (
					<div className="messageSpan" style={{ textAlign: "center", marginTop: "var(--space-xl)" }}>
						{error}
					</div>
				)}

				{team && (
					<>
						{/* Team Header */}
						<div className={styles.teamHeader}>
							<h2 className={styles.teamName}>{team.TeamName}</h2>
							{team.Location && <p className={styles.teamLocation}>{team.Location}</p>}
						</div>
						<div className={styles.sectionWrapper}>
							{/* Dynamic Sections as Accordions */}
							{team.Sections.map((section, sectionIdx) => (
								<Accordion
									key={section.Order}
									title={section.Name}
									defaultOpen={sectionIdx === 0}
								>
									<StatSections
										items={section.Display}
										note={firstEvent(section) ? "First event this season" : undefined}
									/>
								</Accordion>
							))}
						</div>
					</>
				)}
			</div>
		</div>
	);
}
