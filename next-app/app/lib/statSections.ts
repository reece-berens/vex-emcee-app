/**
 * Stat sections for the match and team screens.
 *
 * Turns a team's Display items (inside the accordions) into sections of one-fact rows: label on
 * the left, value on the right. Where several groups share the same facts (the record by match type,
 * ranking points, skills), the section is a small table instead.
 */

import { parsePercent, parsePoints, parseRankingPoints, parseRecord, parseSkill } from "./statText";
import type { RankingPoints, SkillsRun } from "./statText";

type StatItem = VEXEmcee.API.Objects.Display.SectionDisplay;

export type StatRow = { label: string; value: string };
export type StatTable = { columns: string[]; rows: { label: string; cells: string[] }[] };
export type StatSectionView = {
	title: string;
	/** Draws the small red or blue flag before the title */
	color?: "red" | "blue";
	rows?: StatRow[];
	table?: StatTable;
	/** Muted text for a section with nothing in it yet */
	note?: string;
};

const DASH = "–";

const matchCount = (record: string | null) =>
	record ? record.split("-").reduce((sum, n) => sum + Number(n), 0) : 0;

// A win rate means nothing with no matches, and "0.0%" would read as losing them all
const winRate = (percent: string | null, matches: number) => (matches === 0 || percent === null ? DASH : `${percent}%`);

const recordRows = (record: string | null, percent: string | null, matches = matchCount(record)): StatRow[] => [
	{ label: "Record", value: record ?? DASH },
	{ label: "Win rate", value: winRate(percent, matches) },
	{ label: "Matches", value: String(matches) },
];

// "All Matches: 25-12-0 - 67.6% Win Pct." -> { label: "All matches", record, percent }
const seasonLine = (line: string): RecordGroup => {
	const name = line.split(":")[0].replace(/ Matches$/i, "");
	return {
		label: name.toLowerCase() === "all" ? "All matches" : name,
		record: parseRecord(line),
		percent: parsePercent(line),
	};
};

type RecordGroup = { label: string; record: string | null; percent: string | null };

// Every record section is titled "Record". One group shows as rows, several as a small table
const recordSection = (groups: RecordGroup[]): StatSectionView => {
	if (groups.length === 1) return { title: "Record", rows: recordRows(groups[0].record, groups[0].percent) };
	return {
		title: "Record",
		table: {
			columns: ["Record", "Win rate"],
			rows: groups.map((g) => ({ label: g.label, cells: [g.record ?? DASH, winRate(g.percent, matchCount(g.record))] })),
		},
	};
};

// Match info calls it "Qualification WLT", team info "Qualification W-L-T"
const OVERALL = "Overall WLT (Qualification + Elim.)";
const QUALIFICATION = ["Qualification WLT", "Qualification W-L-T"];
const RANK = "Qualifications Ranking";
const isEventRecord = (label: string) => label === OVERALL || QUALIFICATION.includes(label);

function toSection({ SectionLabel: label, SectionData: data = [] }: StatItem): StatSectionView | null {
	const [first, second] = data;

	// Teams only get a line for the kinds of skills runs they've done, so this one can be empty
	if (label === "Skills Results") {
		const runs = data.map(parseSkill);
		if (!runs.length) return { title: "Skills", note: "No skills runs yet" };
		if (runs.every((run): run is SkillsRun => run !== null)) {
			return {
				title: "Skills",
				table: {
					columns: ["High score", "Attempts"],
					rows: runs.map((run) => ({ label: run.type, cells: [run.highScore, run.attempts] })),
				},
			};
		}
	}

	if (!first?.trim()) return null;

	// Team info's season record: "25-12-0", "67.6% Win Rate"
	if (label === "W-L-T") {
		return recordSection([{ label: "All matches", record: parseRecord(first), percent: parsePercent(second) }]);
	}

	// "Total: 4 WP - 159 SP - 24 AP", "Average per match: 1.3 WP - 53.0 SP - 8.0 AP"
	if (label === "WP-SP-AP") {
		const points = data.map(parseRankingPoints);
		if (points.every((p): p is RankingPoints => p !== null)) {
			return {
				title: "Ranking points",
				table: {
					columns: ["WP", "SP", "AP"],
					rows: points.map((p, i) => ({ label: data[i].split(":")[0], cells: [p.wp, p.sp, p.ap] })),
				},
			};
		}
	}

	const color = label.match(/^As (Red|Blue) Alliance WLT$/)?.[1];
	if (color) {
		// "2-0-0 - 2 Total": the match count comes with the record here
		const total = Number(first.match(/(\d+)\s*Total/i)?.[1] ?? matchCount(parseRecord(first)));
		return {
			title: `As ${color.toLowerCase()} alliance`,
			color: color === "Red" ? "red" : "blue",
			rows: recordRows(parseRecord(first), parsePercent(second), total),
		};
	}

	if (label === "WLT") {
		const lines = data.map(seasonLine);
		const elim = lines.find((line) => line.label.toLowerCase().startsWith("elim"));
		// With no elimination matches, all matches and qualification are the same numbers
		return recordSection(!elim || matchCount(elim.record) === 0 ? [lines[0]] : lines);
	}

	if (label === "Points Scored") {
		return {
			title: "Points scored",
			rows: [
				{ label: "Total", value: parsePoints(first) ?? DASH },
				{ label: "Average per match", value: parsePoints(second) ?? DASH },
			],
		};
	}

	if (label === "Awards") {
		return {
			title: "Awards",
			rows: [
				{ label: "Total", value: first.match(/\d+/)?.[0] ?? DASH },
				{ label: "Judged", value: second?.match(/\d+/)?.[0] ?? DASH },
			],
		};
	}

	// A label we don't know yet: show each line as it came, split at its colon when it has one
	return {
		title: label,
		rows: data.map((line) => {
			const [name, ...rest] = line.split(":");
			return rest.length ? { label: name, value: rest.join(":").trim() } : { label: line, value: "" };
		}),
	};
}

/**
 * Sections for one accordion, in order. Overall and Qualification become one Record section,
 * with the team screen's rank as its first row.
 */
export function buildStatSections(displayItems: StatItem[]): StatSectionView[] {
	const hasText = (item: StatItem) => !!item.SectionData?.[0]?.trim();
	const group = (label: string, item?: StatItem): RecordGroup | null =>
		item && hasText(item) ? { label, record: parseRecord(item.SectionData[0]), percent: parsePercent(item.SectionData[1]) } : null;

	const overall = group("Overall", displayItems.find((i) => i.SectionLabel === OVERALL));
	const quali = group("Qualification", displayItems.find((i) => QUALIFICATION.includes(i.SectionLabel)));
	const eventGroups = overall && quali && overall.record !== quali.record ? [overall, quali] : [quali ?? overall].filter((g): g is RecordGroup => g !== null);

	// "#3", or "N/A" before the team has a rank
	const rankText = displayItems.find((i) => i.SectionLabel === RANK)?.SectionData?.[0]?.trim();
	const rank: StatRow | null = rankText ? { label: "Rank", value: rankText.startsWith("#") ? rankText : DASH } : null;

	const sections: StatSectionView[] = [];
	let recordAdded = false;
	for (const item of displayItems) {
		if (isEventRecord(item.SectionLabel) || item.SectionLabel === RANK) {
			if (recordAdded) continue;
			recordAdded = true;
			const record = eventGroups.length ? recordSection(eventGroups) : null;
			if (record?.rows && rank) record.rows.unshift(rank);
			else if (rank) sections.push({ title: "Rank", rows: [{ ...rank, label: "Qualification rank" }] });
			if (record) sections.push(record);
			continue;
		}
		const section = toSection(item);
		if (section) sections.push(section);
	}
	return sections;
}

const recordOf = (items: StatItem[], labels: string[]) =>
	parseRecord(items.find((i) => labels.includes(i.SectionLabel))?.SectionData?.[0]);
const totalPointsOf = (items: StatItem[]) => items.find((i) => i.SectionLabel === "WP-SP-AP")?.SectionData?.[0] ?? null;

/**
 * True when This Season is exactly This Event's numbers. The season record includes this
 * event's elims, so a team that made elims won't match.
 */
export function isFirstEventOfSeason(thisEvent: StatItem[], thisSeason: StatItem[]): boolean {
	const eventRecord = recordOf(thisEvent, QUALIFICATION);
	return (
		eventRecord !== null &&
		eventRecord === recordOf(thisSeason, ["W-L-T"]) &&
		totalPointsOf(thisEvent) === totalPointsOf(thisSeason)
	);
}
