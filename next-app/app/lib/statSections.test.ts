import { describe, expect, it } from "vitest";
import { buildStatSections, isFirstEventOfSeason } from "./statSections";

const item = (SectionLabel: string, ...SectionData: string[]) => ({ SectionLabel, SectionData });

const overall = (record: string) => item("Overall WLT (Qualification + Elim.)", record, "83.3% Win Pct.");
const quali = (record: string) => item("Qualification WLT", record, "83.3% Win Pct.");

describe("buildStatSections", () => {
	it("shows one Record section while Overall matches Qualification", () => {
		const sections = buildStatSections([overall("2-0-1"), quali("2-0-1"), item("Points Scored", "Total: 218 points")]);
		expect(sections.map((s) => s.title)).toEqual(["Record", "Points scored"]);
		expect(sections[0].table).toBeUndefined();
		expect(sections[0].rows?.[0]).toEqual({ label: "Record", value: "2-0-1" });
	});

	it("shows Overall and Qualification as a table once elimination matches change Overall", () => {
		const [section] = buildStatSections([overall("4-1-1"), quali("2-0-1")]);
		expect(section.title).toBe("Record");
		expect(section.table?.rows).toEqual([
			{ label: "Overall", cells: ["4-1-1", "83.3%"] },
			{ label: "Qualification", cells: ["2-0-1", "83.3%"] },
		]);
	});

	it("splits a record into record, win rate and match count rows", () => {
		const [section] = buildStatSections([quali("2-0-1")]);
		expect(section.rows).toEqual([
			{ label: "Record", value: "2-0-1" },
			{ label: "Win rate", value: "83.3%" },
			{ label: "Matches", value: "3" },
		]);
	});

	it("shows a dash for the win rate when there are no matches", () => {
		const [section] = buildStatSections([item("Qualification WLT", "0-0-0", "0.0% Win Pct.")]);
		expect(section.title).toBe("Record");
		expect(section.rows?.[1]).toEqual({ label: "Win rate", value: "–" });
	});

	it("takes the alliance match count from the Total, and marks the color", () => {
		const [section] = buildStatSections([item("As Blue Alliance WLT", "2-0-0 - 2 Total", "100.0% Win Pct.")]);
		expect(section.title).toBe("As blue alliance");
		expect(section.color).toBe("blue");
		expect(section.rows?.[2]).toEqual({ label: "Matches", value: "2" });
	});

	it("shows the season record as one group when there are no elimination matches", () => {
		const [section] = buildStatSections([
			item(
				"WLT",
				"All Matches: 9-15-1 - 38.0% Win Pct.",
				"Qualification Matches: 9-15-1 - 38.0% Win Pct.",
				"Elimination Matches: 0-0-0 - 0.0% Win Pct.",
			),
		]);
		expect(section.title).toBe("Record");
		expect(section.table).toBeUndefined();
		expect(section.rows?.[0]).toEqual({ label: "Record", value: "9-15-1" });
	});

	it("shows the season record as a table when there are elimination matches", () => {
		const [section] = buildStatSections([
			item(
				"WLT",
				"All Matches: 25-12-0 - 67.6% Win Pct.",
				"Qualification Matches: 19-8-0 - 70.4% Win Pct.",
				"Elimination Matches: 6-4-0 - 60.0% Win Pct.",
			),
		]);
		expect(section.title).toBe("Record");
		expect(section.table?.columns).toEqual(["Record", "Win rate"]);
		expect(section.table?.rows).toEqual([
			{ label: "All matches", cells: ["25-12-0", "67.6%"] },
			{ label: "Qualification", cells: ["19-8-0", "70.4%"] },
			{ label: "Elimination", cells: ["6-4-0", "60.0%"] },
		]);
	});

	it("reads points and awards", () => {
		const sections = buildStatSections([
			item("Points Scored", "Total: 218 points", "Average per match: 72.7 points"),
			item("Awards", "3 Total Awards", "1 Judged Awards"),
		]);
		expect(sections[0].rows).toEqual([
			{ label: "Total", value: "218" },
			{ label: "Average per match", value: "72.7" },
		]);
		expect(sections[1].rows).toEqual([
			{ label: "Total", value: "3" },
			{ label: "Judged", value: "1" },
		]);
	});

	it("skips a section with no text, and still shows one it doesn't know", () => {
		const sections = buildStatSections([item("Points Scored", ""), item("New Stat", "Best: 5")]);
		expect(sections).toEqual([{ title: "New Stat", rows: [{ label: "Best", value: "5" }] }]);
	});
});

describe("buildStatSections on the team screen", () => {
	const teamQuali = (record: string) => item("Qualification W-L-T", record, "66.7% Win Rate");

	it("puts the rank first in the event's Record section", () => {
		const sections = buildStatSections([teamQuali("2-1-0"), item("Qualifications Ranking", "#3")]);
		expect(sections.map((s) => s.title)).toEqual(["Record"]);
		expect(sections[0].rows).toEqual([
			{ label: "Rank", value: "#3" },
			{ label: "Record", value: "2-1-0" },
			{ label: "Win rate", value: "66.7%" },
			{ label: "Matches", value: "3" },
		]);
	});

	it("shows a dash for a rank of N/A", () => {
		const [section] = buildStatSections([teamQuali("0-0-0"), item("Qualifications Ranking", "N/A")]);
		expect(section.rows?.[0]).toEqual({ label: "Rank", value: "–" });
	});

	it("reads ranking points as a table of total and average", () => {
		const [section] = buildStatSections([
			item("WP-SP-AP", "Total: 4 WP - 159 SP - 24 AP", "Average per match: 1.3 WP - 53.0 SP - 8.0 AP"),
		]);
		expect(section.title).toBe("Ranking points");
		expect(section.table).toEqual({
			columns: ["WP", "SP", "AP"],
			rows: [
				{ label: "Total", cells: ["4", "159", "24"] },
				{ label: "Average per match", cells: ["1.3", "53.0", "8.0"] },
			],
		});
	});

	it("reads skills runs as a table, one row per kind of run", () => {
		const [section] = buildStatSections([
			item("Skills Results", "Driver: 3 attempts, 38 high score", "Programming: 1 attempt, 12 high score"),
		]);
		expect(section.table?.rows).toEqual([
			{ label: "Driver", cells: ["38", "3"] },
			{ label: "Programming", cells: ["12", "1"] },
		]);
	});

	it("shows a note when there are no skills runs", () => {
		expect(buildStatSections([item("Skills Results")])).toEqual([{ title: "Skills", note: "No skills runs yet" }]);
	});

	it("titles the season record Record too", () => {
		const [section] = buildStatSections([item("W-L-T", "25-12-0", "67.6% Win Rate")]);
		expect(section.title).toBe("Record");
		expect(section.rows?.[0]).toEqual({ label: "Record", value: "25-12-0" });
	});
});

describe("isFirstEventOfSeason", () => {
	const points = (wp: number) => item("WP-SP-AP", `Total: ${wp} WP - 100 SP - 10 AP`);
	const event = [item("Qualification W-L-T", "2-1-0", "66.7% Win Rate"), points(4)];

	it("is true when the season is exactly this event", () => {
		expect(isFirstEventOfSeason(event, [item("W-L-T", "2-1-0", "66.7% Win Rate"), points(4)])).toBe(true);
	});

	it("is false once the season has other matches", () => {
		expect(isFirstEventOfSeason(event, [item("W-L-T", "5-3-0", "62.5% Win Rate"), points(4)])).toBe(false);
	});

	it("is false when the records match but the season has more points", () => {
		expect(isFirstEventOfSeason(event, [item("W-L-T", "2-1-0", "66.7% Win Rate"), points(9)])).toBe(false);
	});
});
