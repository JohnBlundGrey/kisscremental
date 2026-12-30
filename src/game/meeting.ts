import { getGirl, type Girl, type GirlSlot, getTier, type Place, type Stat } from "./girls";
import { createProducers } from "./producers";
import { getPatienceDoublings, STAT_MILESTONES } from "./stats";

/** Interest at the start of a meeting and after a change of pace. */
export const STARTING_INTEREST = 10;

/** Max patience multiplier per tier. */
const TIER_PATIENCE = 0.5;

/** Patience at the start of a meeting before her impressions double it. */
const BASE_PATIENCE = 60;

/** Patience at the start of a meeting. Doubles with her impressions of your stats, and is multiplied by `TIER_PATIENCE` per tier. */
export const getMaxPatience = (stats: Record<Stat, number>, girl: Girl) =>
  Math.round(
    BASE_PATIENCE * 2 ** getPatienceDoublings(stats, girl) * TIER_PATIENCE ** getTier(girl),
  );

/** Patience a change of pace gives back, up to her max: 10% of max patience from the creativity milestone, otherwise 0. */
export const getPacePatience = (stats: Record<Stat, number>, girl: Girl) =>
  stats.Creativity >= STAT_MILESTONES.Creativity.pacePatience.level
    ? Math.round(getMaxPatience(stats, girl) * 0.1)
    : 0;

/** Patience a drink gives back, up to her max. */
export const DRINK_PATIENCE = 50;

/** Money price of a drink in a meeting. */
export const DRINK_PRICE = 25;

/** Interest price of the next drink in a meeting: 1e10, then x1e10. */
export const getDrinkInterest = (drinks: number) => 1e10 ** (drinks + 1);

const DETERMINATION_DIVISOR = 10_000;

/** Determination multiplier per tier. */
const TIER_DETERMINATION = 2;

/** Determination per power of ten of peak interest: `TIER_DETERMINATION` per tier. */
const getDeterminationRate = (girl: Girl) => TIER_DETERMINATION ** getTier(girl);

/** Determination earned for a meeting's peak interest. Spread evenly over each power of ten, so a rate of 2 pays at 1e5, 3.2e5, 1e6 and so on. */
export const getDetermination = (peakInterest: number, girl: Girl) =>
  Math.max(
    0,
    Math.floor(getDeterminationRate(girl) * Math.log10(peakInterest / DETERMINATION_DIVISOR)),
  );

/** Peak interest needed to earn one more determination. */
export const getNextDeterminationGoal = (peakInterest: number, girl: Girl) =>
  DETERMINATION_DIVISOR *
  10 ** ((getDetermination(peakInterest, girl) + 1) / getDeterminationRate(girl));

/** Creates the starting state for a meeting with the girl in a slot, at a place. The player score in percent is taken from her patience. */
export const createMeeting = (
  { girl, girlId }: GirlSlot,
  place: Place,
  savedGirls: Record<string, Girl>,
  stats: Record<Stat, number>,
  playerScore: number,
) => ({
  active: true,
  girl,
  girlId,
  place,
  interest: STARTING_INTEREST,
  peakInterest: STARTING_INTEREST,
  patienceSpent: Math.round(
    (getMaxPatience(stats, getGirl({ girl, girlId }, savedGirls)) * playerScore) / 100,
  ),
  producers: createProducers(stats),
  paceChanges: 0,
  drinks: 0,
  tension: 0,
  usedActions: [] as string[],
  /** Used actions carried over from earlier meetings, like getting her number. */
  keptActions: [] as string[],
  failedActions: [] as string[],
  /** Last tension action done since the last pace change. */
  lastAction: undefined as string | undefined,
});
