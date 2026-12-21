/**
 * Stat sections for the match screen's team cards
 *
 * Draws the sections from lib/statSections: a title, then one light card of label and value rows,
 * or a small table for the season record by match type.
 */

import { buildStatSections } from "../../lib/statSections";
import type { StatSectionView } from "../../lib/statSections";
import { parsePoints, parseRecord } from "../../lib/statText";
import styles from "./MatchDetails.module.css";

export type AllianceColor = "red" | "blue";
type Team = VEXEmcee.API.Objects.MatchInfo.V5RCTeam;
type StatItem = VEXEmcee.API.Objects.Display.SectionDisplay;

/**
 * Extract summary stats from team's "This Event" data
 */
export function getTeamSummary(team: Team) {
	const thisEvent = team.Stats.find((s) => s.Name === "This Event");
	if (!thisEvent) return { record: "—", avgPoints: "—" };

	let record = "—";
	let avgPoints = "—";

	for (const item of thisEvent.Display) {
		if (item.SectionLabel.includes("Overall WLT")) {
			record = parseRecord(item.SectionData[0]) ?? record;
		}
		if (item.SectionLabel === "Points Scored") {
			avgPoints = parsePoints(item.SectionData[1]) ?? avgPoints;
		}
	}

	return { record, avgPoints };
}

function SectionCard({ section }: { section: StatSectionView }) {
	const titleClass = section.color
		? `${styles.subheader} ${section.color === "red" ? styles.subheaderRed : styles.subheaderBlue}`
		: styles.subheader;

	return (
		<div>
			<div className={titleClass}>{section.title}</div>
			<div className={styles.statCard}>
				{section.rows && (
					<dl className={styles.statRows}>
						{section.rows.map((row, i) => (
							<div
								key={i}
								className={styles.statRow}
							>
								<dt>{row.label}</dt>
								<dd>{row.value}</dd>
							</div>
						))}
					</dl>
				)}
				{section.table && (
					<table className={styles.statTable}>
						<thead>
							<tr>
								<td />
								{section.table.columns.map((column) => (
									<th
										key={column}
										scope="col"
									>
										{column}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{section.table.rows.map((row) => (
								<tr key={row.label}>
									<th scope="row">{row.label}</th>
									{row.cells.map((cell, i) => (
										<td key={i}>{cell}</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				)}
			</div>
		</div>
	);
}

export function renderStatSections(displayItems: StatItem[]) {
	return buildStatSections(displayItems).map((section, i) => (
		<SectionCard
			key={i}
			section={section}
		/>
	));
}
