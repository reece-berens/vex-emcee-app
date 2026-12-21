/**
 * MatchSkeleton Component
 *
 * The match screen while it loads, laid out with the same classes as the loaded screen.
 * Light cards are solid grey blocks, and text on the panels is a grey bar about the width
 * of a typical qualification match's text.
 */

import Accordion from "../../components/Accordion";
import { subheaderClass } from "../../components/StatSections";
import styles from "./MatchDetails.module.css";

function Bar({ em }: { em: number }) {
	return (
		<span
			className={`${styles.skeleton} ${styles.skeletonText}`}
			style={{ width: `${em}em` }}
		/>
	);
}

// Gives the hidden contents of a grey card the same size as the real ones
function Side({ color }: { color: "red" | "blue" }) {
	return (
		<div className={`${styles.scoreSide} ${styles[color]}`}>
			<span className="flag-wrap">
				<span className="flag">{color === "red" ? "RED" : "BLUE"}</span>
			</span>
			<span className={styles.scoreValue}>00</span>
		</div>
	);
}

// The chevron is hidden, so accordion title bars start where it was (20px icon + 4px gap)
const CHEVRON_EM = 1.5;

function TeamCard() {
	return (
		<div className={styles.teamCard}>
			<div className={styles.teamCardHeader}>
				<div className={styles.teamCardHeaderMain}>
					<span className={styles.teamNumber}>
						<Bar em={3.8} />
					</span>
					<span className={`${styles.teamLink} ${styles.skeletonHidden}`}>
						<span className={styles.skeletonIcon} />
					</span>
				</div>
				<div className={styles.teamCardHeaderDetails}>
					<span className={styles.teamName}>
						<Bar em={8.5} />
					</span>
					<span className={styles.teamLocation}>
						<Bar em={21.5} />
					</span>
				</div>
			</div>

			<div className={styles.highlightsSection}>
				<div className={subheaderClass}>
					<Bar em={5.4} />
				</div>
				<div className={`${styles.summaryRow} ${styles.skeletonCard}`}>
					{[1, 2].map((i) => (
						<div
							key={i}
							className={styles.summaryBox}
						>
							<span className={styles.summaryLabel}>Label</span>
							<span className={styles.summaryValue}>00</span>
						</div>
					))}
				</div>
			</div>

			<div className={`${styles.accordionStack} ${styles.skeletonAccordions}`}>
				<Accordion
					title={<Bar em={5.2 + CHEVRON_EM} />}
					className={styles.accordionTop}
					noHoverBorder={true}
					defaultOpen={false}
				>
					{null}
				</Accordion>
				<Accordion
					title={<Bar em={6.6 + CHEVRON_EM} />}
					className={styles.accordionBottom}
					noHoverBorder={true}
					defaultOpen={false}
				>
					{null}
				</Accordion>
			</div>
		</div>
	);
}

export default function MatchSkeleton() {
	return (
		<div
			aria-hidden="true"
			inert
		>
			<div className={styles.matchHeader}>
				<span className={styles.matchTitle}>
					<Bar em={11} />
				</span>
			</div>

			<div className={`${styles.scoreSection} ${styles.skeletonCard}`}>
				<div className={styles.scoreRow}>
					<Side color="red" />
					<span className={styles.vs}>VS</span>
					<Side color="blue" />
				</div>
				<div className={styles.scoreBar} />
			</div>

			<div className={styles.alliancesContainer}>
				{[8, 8.5].map((title) => (
					<div
						key={title}
						className={styles.allianceSection}
					>
						<div className={`${styles.allianceHeader} ${styles.skeletonAllianceHeader}`}>
							<span className={styles.allianceTitle}>
								<Bar em={title} />
							</span>
						</div>
						<TeamCard />
						<TeamCard />
					</div>
				))}
			</div>
		</div>
	);
}
