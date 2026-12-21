/**
 * StatSections Component
 *
 * The stats inside a match or team accordion: each section is a title, then one light card
 * of label and value rows, a small table, or a muted note when there's nothing to show.
 *
 * Props:
 * @param {Array} items - The section's Display items from the API
 * @param {string} note - Shown on its own instead of the items, like "First event this season"
 */

import { buildStatSections } from "../lib/statSections";
import type { StatSectionView } from "../lib/statSections";
import styles from "./StatSections.module.css";

type StatItem = VEXEmcee.API.Objects.Display.SectionDisplay;

/** Section title style, also used for Highlights */
export const subheaderClass = styles.subheader;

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
				{section.note && <p className={styles.note}>{section.note}</p>}
			</div>
		</div>
	);
}

export default function StatSections({ items, note }: { items: StatItem[]; note?: string }) {
	return (
		<div className={styles.statBody}>
			{note ? (
				<div className={styles.statCard}>
					<p className={styles.note}>{note}</p>
				</div>
			) : (
				buildStatSections(items).map((section, i) => (
					<SectionCard
						key={i}
						section={section}
					/>
				))
			)}
		</div>
	);
}

/** Bar widths in em: rows are [label, value], table rows are [label, ...cells] */
export type SkeletonSection = { title: number; rows?: number[][]; table?: { columns: number[]; rows: number[][] } };

export function StatSectionsSkeleton({
	sections,
	barClassName,
	cardClassName,
}: {
	sections: SkeletonSection[];
	barClassName: string;
	cardClassName: string;
}) {
	const bar = (em: number) => (
		<span
			className={barClassName}
			style={{ width: `${em}em` }}
		/>
	);

	return (
		<div className={styles.statBody}>
			{sections.map((section, i) => (
				<div key={i}>
					<div className={styles.subheader}>{bar(section.title)}</div>
					<div className={`${styles.statCard} ${cardClassName}`}>
						{section.rows && (
							<dl className={styles.statRows}>
								{section.rows.map(([label, value], j) => (
									<div
										key={j}
										className={styles.statRow}
									>
										<dt>{bar(label)}</dt>
										<dd>{bar(value)}</dd>
									</div>
								))}
							</dl>
						)}
						{section.table && (
							<table className={styles.statTable}>
								<thead>
									<tr>
										<td />
										{section.table.columns.map((column, j) => (
											<th
												key={j}
												scope="col"
											>
												{bar(column)}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{section.table.rows.map(([label, ...cells], j) => (
										<tr key={j}>
											<th scope="row">{bar(label)}</th>
											{cells.map((cell, k) => (
												<td key={k}>{bar(cell)}</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						)}
					</div>
				</div>
			))}
		</div>
	);
}
