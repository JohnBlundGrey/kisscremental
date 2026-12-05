import type { Girl, Stat } from "./girls";
import { createProducers } from "./producers";
import { getAttraction } from "./stats";

/** Interest at the start of a meeting and after a change of pace. */
export const STARTING_INTEREST = 10;

/** Patience at the start of a meeting. Doubles for every percent of attraction. */
export const getMaxPatience = (stats: Record<Stat, number>, girl: Girl) =>
  Math.round(30 * 2 ** getAttraction(stats, girl));

/** Patience a drink gives back, up to her max. */
export const DRINK_PATIENCE = 50;

/** Money price of the next drink in a meeting: 25, then doubling. */
export const getDrinkPrice = (drinks: number) => 25 * 2 ** drinks;

/** Interest price of the next drink in a meeting: 1e10, then x1e10. */
export const getDrinkInterest = (drinks: number) => 1e10 ** (drinks + 1);

const DETERMINATION_DIVISOR = 10_000;

/** Determination earned for a meeting's peak interest. */
export const getDetermination = (peakInterest: number) =>
  Math.max(0, Math.floor(Math.log10(peakInterest / DETERMINATION_DIVISOR)));

/** Peak interest needed to earn one more determination. */
export const getNextDeterminationGoal = (peakInterest: number) =>
  DETERMINATION_DIVISOR * 10 ** (getDetermination(peakInterest) + 1);

/** Creates the starting state for a meeting with a girl. The player score in percent is taken from her patience. */
export const createMeeting = (
  girl: Girl,
  stats: Record<Stat, number>,
  playerScore: number,
) => ({
  active: true,
  girl,
  interest: STARTING_INTEREST,
  peakInterest: STARTING_INTEREST,
  patienceSpent: Math.round((getMaxPatience(stats, girl) * playerScore) / 100),
  producers: createProducers(stats),
  paceChanges: 0,
  drinks: 0,
});
