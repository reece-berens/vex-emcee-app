/**
 * Stat sections for the match screen's team cards.
 *
 * Turns a team's Display items (inside the "This Event" and "Season Stats" accordions) into
 * sections of one-fact rows: label on the left, value on the right. Where several groups share
 * the same facts (the season record by match type), the section is a small table instead.
 */

import { parsePercent, parsePoints, parseRecord } from "./statText";

type StatItem = VEXEmcee.API.Objects.Display.SectionDisplay;

export type StatRow = { label: string; value: string };
export type StatTable = { columns: string[]; rows: { label: string; cells: string[] }[] };
export type StatSectionView = {
	title: string;
	/** Draws the small red or blue flag before the title */
	color?: "red" | "blue";
	rows?: StatRow[];
	table?: StatTable;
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

const OVERALL = "Overall WLT (Qualification + Elim.)";
const QUALIFICATION = "Qualification WLT";

function toSection({ SectionLabel: label, SectionData: data = [] }: StatItem): StatSectionView | null {
	const [first, second] = data;
	if (!first?.trim()) return null;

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
 * The sections to show for one accordion, in order. This Event's Overall and Qualification records
 * become one "Record" section, shown as one group while they match, which they do until
 * elimination rounds start.
 */
export function buildStatSections(displayItems: StatItem[]): StatSectionView[] {
	const hasText = (item: StatItem) => !!item.SectionData?.[0]?.trim();
	const group = (label: string, item?: StatItem): RecordGroup | null =>
		item && hasText(item) ? { label, record: parseRecord(item.SectionData[0]), percent: parsePercent(item.SectionData[1]) } : null;

	const overall = group("Overall", displayItems.find((i) => i.SectionLabel === OVERALL));
	const quali = group("Qualification", displayItems.find((i) => i.SectionLabel === QUALIFICATION));
	const eventGroups = overall && quali && overall.record !== quali.record ? [overall, quali] : [quali ?? overall].filter((g): g is RecordGroup => g !== null);

	const sections: StatSectionView[] = [];
	let recordAdded = false;
	for (const item of displayItems) {
		if (item.SectionLabel === OVERALL || item.SectionLabel === QUALIFICATION) {
			if (!recordAdded && eventGroups.length) sections.push(recordSection(eventGroups));
			recordAdded = true;
			continue;
		}
		const section = toSection(item);
		if (section) sections.push(section);
	}
	return sections;
}
