/**
 * Match screen stat helpers
 *
 * The alliance color type, and the team summary read from a team's "This Event" data.
 */

import { parsePoints, parseRecord } from "../../lib/statText";

export type AllianceColor = "red" | "blue";
type Team = VEXEmcee.API.Objects.MatchInfo.V5RCTeam;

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
