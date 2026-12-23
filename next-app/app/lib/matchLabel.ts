/**
 * Match labels for the match screen header and the match list cards.
 *
 * Built from the round, series and game numbers the match info endpoint sends.
 * Round numbers are RobotEvents' MatchRoundType (RE.Objects/MatchRoundType.cs).
 * The game number only shows from game 2, since most series are a single game.
 */

const ROUND_OF: Record<number, number> = { 6: 16, 7: 32, 8: 64, 9: 128 };

export function matchLabel(round: number, instance: number, number: number): string {
	const game = number >= 2 ? `, Game ${number}` : "";

	switch (round) {
		case 1:
			return `Practice Match ${number}`;
		case 2:
			return `Qualification Match ${number}`;
		case 3:
			return `Quarterfinal ${instance}${game}`;
		case 4:
			return `Semifinal ${instance}${game}`;
		case 5:
			return `Final${game}`;
	}

	if (ROUND_OF[round]) {
		return `Round of ${ROUND_OF[round]}, Match ${instance}${game}`;
	}

	return `Match ${number}`;
}

/** Round names as they appear in match keys (the MatchRoundType names) */
const ROUND_NUMBERS: Record<string, number> = {
	Practice: 1,
	Qualification: 2,
	QuarterFinal: 3,
	SemiFinal: 4,
	Final: 5,
	Round16: 6,
	Round32: 7,
	Round64: 8,
	Round128: 9,
	Unknown: 99,
};

export type MatchKeyParts = { round: number; instance: number; number: number };

/**
 * The round, series and game from a match key: "{EventID}~{DivisionID}~{Round}~{Instance}~{MatchNumber}".
 * "99001~1~Qualification~1~3" -> { round: 2, instance: 1, number: 3 }
 * Returns null when the key isn't in that shape.
 */
export function parseMatchKey(key: string): MatchKeyParts | null {
	const parts = key.split("~");
	if (parts.length !== 5) return null;

	const [, , roundName, instance, number] = parts;
	const round = ROUND_NUMBERS[roundName];
	if (round === undefined || !/^\d+$/.test(instance) || !/^\d+$/.test(number)) return null;

	return { round, instance: Number(instance), number: Number(number) };
}

/**
 * The same label, read from a match key.
 * "99001~1~Qualification~1~3" -> "Qualification Match 3"
 * Returns null when the key isn't in that shape, so the caller can show something else.
 */
export function matchLabelFromKey(key: string): string | null {
	const parts = parseMatchKey(key);
	return parts ? matchLabel(parts.round, parts.instance, parts.number) : null;
}

/** Shorter Round of N labels for the match list cards: "R128 · Match 12-3" */
export function matchCardLabel(round: number, instance: number, number: number): string {
	if (!ROUND_OF[round]) return matchLabel(round, instance, number);
	const game = number >= 2 ? `-${number}` : "";
	return `R${ROUND_OF[round]} · Match ${instance}${game}`;
}

/** The card label, read from a match key */
export function matchCardLabelFromKey(key: string): string | null {
	const parts = parseMatchKey(key);
	return parts ? matchCardLabel(parts.round, parts.instance, parts.number) : null;
}
