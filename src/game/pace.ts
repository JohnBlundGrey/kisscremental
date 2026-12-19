import type { AchievementName } from "./achievements";
import { type Girl, getTier, type Stat } from "./girls";

/** Changes of pace needed in one meeting to earn an interest's achievement. */
const ACHIEVEMENT_PACE = 3;

/** The achievement for reaching `ACHIEVEMENT_PACE` changes of pace with a girl interested in each stat. */
const PACE_ACHIEVEMENTS = {
  Fitness: "Workout Partner",
  Charm: "Casanova",
  Creativity: "Signature Cocktail",
  Intelligence: "Reading the Room",
} satisfies Record<Stat, AchievementName>;

/** Changes of pace needed in one meeting with tier 1 or up to unlock tension for every girl. */
const TENSION_PACE = 1;

/** Achievements earned by reaching this many changes of pace with her. */
export const getPaceAchievements = (girl: Girl, paceChanges: number): AchievementName[] => [
  ...(paceChanges >= ACHIEVEMENT_PACE ? girl.interests.map((stat) => PACE_ACHIEVEMENTS[stat]) : []),
  ...(paceChanges >= TENSION_PACE && getTier(girl) >= 1 ? ["Higher Stakes" as const] : []),
];

/** Index of the producer that must be bought to change pace. */
export const PACE_PRODUCER = 4;

/** Bought count needed for the next change of pace: 5, then 15 more each time. */
export const getPaceGoal = (paceChanges: number) => 5 + 15 * paceChanges;

/** Output multiplier for every producer from the meeting's changes of pace. */
export const getPace = (paceChanges: number) => 2 ** paceChanges;
