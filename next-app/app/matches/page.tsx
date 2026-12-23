/**
 * Matches Page
 *
 * The match list for the registered event, in the server's order, under headings:
 * the latest results, then what's up next, then earlier results (closed to start).
 *
 * This page is only accessible after event registration
 * (controlled by eventRegistered state in AppWrapper).
 */

"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSetPageTitle, useScrollY, useEventRegistered, useRefreshKey } from "../components/AppWrapper";
import ServerConnector from "../serverConnector";
import { matchCardLabelFromKey, matchLabelFromKey } from "../lib/matchLabel";
import { groupMatches } from "../lib/matchGroups";
import MatchGroup from "./MatchGroup";
import styles from "./Matches.module.css";

type Match = VEXEmcee.API.Objects.MatchList.V5RC;

// Screen readers still get the full name
function CardLabel({ match }: { match: Match }) {
	const fullLabel = matchLabelFromKey(match.Key) ?? match.MatchName;
	const cardLabel = matchCardLabelFromKey(match.Key) ?? fullLabel;
	if (cardLabel === fullLabel) return fullLabel;
	return (
		<>
			<span aria-hidden="true">{cardLabel}</span>
			<span className="sr-only">{fullLabel}</span>
		</>
	);
}

// Unplayed matches come with 0 for both scores, which would look and sound like a 0 to 0 result
const noScore = (
	<>
		<span
			aria-hidden="true"
			className={styles.noScore}
		>
			-
		</span>
		<span className="sr-only">no score yet</span>
	</>
);

export default function Matches() {
	const setPageTitle = useSetPageTitle();
	const router = useRouter();
	const eventRegistered = useEventRegistered();
	const scrollY = useScrollY();
	const refreshKey = useRefreshKey();
	const [matches, setMatches] = useState<Match[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (eventRegistered === false) {
			router.replace("/");
		}
	}, [eventRegistered, router]);

	useEffect(() => {
		setPageTitle("Matches");
	}, [setPageTitle]);

	useEffect(() => {
		const fetchMatches = async () => {
			const result = await ServerConnector.GetMatchList({});
			if (result.Success) {
				// This list only shows V5RC matches (red and blue alliances)
				setMatches((result.Matches ?? []) as Match[]);
			} else {
				setError(result.ErrorMessage);
			}
			setLoading(false);
		};
		fetchMatches();
	}, [refreshKey]);

	if (!eventRegistered) return null;

	const groups = groupMatches(matches);

	/**
     * Renders one half of the card per alliance.
	 */
	const renderAlliance = (match: Match, color: "red" | "blue") => {
		const alliance = color === "red" ? match.Red : match.Blue;
		const won = match.Scored && (color === "red" ? match.RedWin : match.BlueWin);
		const tied = match.Scored && match.Tie;

		return (
			<div className={`${styles.allianceRow} ${styles[color]} ${won ? styles.winner : ""} ${tied ? styles.tie : ""}`}>
				<span className={styles.side}>
					<span className={styles.allianceName}>
						{color === "red" ? "Red" : "Blue"}
						<span className={styles.allianceWord}> Alliance</span>
					</span>
					<span className={styles.teams}>
						{alliance.TeamNumbers.map((team) => (
							<span
								key={team}
								className={styles.team}
							>
								{team}
							</span>
						))}
					</span>
				</span>
				<span className={styles.score}>
					<span
						className={styles.marker}
						aria-hidden="true"
					>
						{won && <span className={`tag tag-win ${styles.winLetter}`}>W</span>}
					</span>
					<span className={styles.points}>{match.Scored || match.Started ? alliance.Score : noScore}</span>
					{won && <span className="sr-only">, winner</span>}
					{tied && <span className="sr-only">, tie</span>}
				</span>
			</div>
		);
	};

	const renderCard = (match: Match) => (
		<Link
			key={match.Key}
			href={`/match/${match.Key}`}
			className={`card ${styles.card}`}
		>
			<div className={styles.topRow}>
				<span className={styles.matchName}>
					<CardLabel match={match} />
				</span>

				<div className={styles.statusWrapper}>
					{/* Time, only until the match starts */}
					{!match.Scored && !match.Started && match.Scheduled && (
						<span className={styles.scheduled}>
							{new Date(match.Scheduled).toLocaleTimeString("en-US", {
								hour: "numeric",
								minute: "2-digit",
								hour12: true,
							})}
						</span>
					)}
					{/* COMPLETED status */}
					{match.Scored && (
						<svg
							data-slot="icon"
							fill="none"
							stroke="var(--text-muted)"
							strokeWidth="2"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
							role="img"
							aria-label="Scored"
							width="24"
							height="24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
							></path>
						</svg>
					)}
					{/* LIVE status: started but not scored yet */}
					{!match.Scored && match.Started && <span className="tag tag-live">LIVE</span>}
				</div>
			</div>
			<div className={styles.alliances}>
				{renderAlliance(match, "red")}
				<span
					className={styles.vs}
					aria-hidden="true"
				>
					{match.Scored && match.Tie ? <span className="tag">Tie</span> : "VS"}
				</span>
				{renderAlliance(match, "blue")}
			</div>
		</Link>
	);

	return (
		<main className={`layout-main ${styles.page}`}>
			<div className="layout-content">
				<h1
					className={`text-hero heading-primary ${styles.pageTitle}`}
					style={{
						clipPath: scrollY > 0 ? `inset(${Math.min(100, scrollY * 3)}% 0 0 0)` : "none",
					}}
				>
					Matches
				</h1>
				{loading && (
					<section className="cardback bg-transparent">
						<p
							className="sr-only"
							role="status"
						>
							Loading matches
						</p>
						<div className={styles.cardGrid}>
							{[...Array(12)].map((_, i) => (
								<div
									key={i}
									className={styles.skeletonCard}
									style={{ opacity: 1.15 - i * 0.15 }}
								/>
							))}
						</div>
					</section>
				)}
				{error && (
					<section className={`cardback bg-transparent ${styles.messageSection}`}>
						<svg
							width="24"
							height="24"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.5"
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
						</svg>
						<div className="messageSpan">{"Error | " + error}</div>
					</section>
				)}
				{!loading && !error && matches.length === 0 && (
					<section className={`cardback bg-transparent ${styles.messageSection}`}>
						<div className="messageSpan">No match data to display</div>
					</section>
				)}
				{!loading && !error && matches.length > 0 && (
					<section className="cardback bg-transparent">
						{groups ? (
							groups.map((group) => (
								<MatchGroup
									key={group.id}
									title={group.title}
									count={group.matches.length}
									defaultOpen={group.id !== "earlier"}
								>
									{group.matches.map(renderCard)}
								</MatchGroup>
							))
						) : (
							<div className={styles.cardGrid}>{matches.map(renderCard)}</div>
						)}
					</section>
				)}
			</div>
		</main>
	);
}
