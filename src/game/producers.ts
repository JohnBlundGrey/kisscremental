import { range, sumBy } from "lodash-es";
import { getCharmMultiplier } from "./bartending";
import { type Girl, getTier, type Stat } from "./girls";
import { getPace } from "./pace";
import { getStatMultiplier, STAT_MILESTONES } from "./stats";
import { getTensionBoost } from "./tension";
import { getFeatMultiplier } from "./training";

/** All producers, in order. Each makes the one before it. The first makes interest. `unlockCost` is the interest needed to permanently unlock it. */
export const PRODUCERS = [
  { name: "Jokes", unlockCost: 0, baseCost: 10, costGrowth: 1.05, rate: 1 },
  {
    name: "Stories",
    unlockCost: 0,
    baseCost: 400,
    costGrowth: 1.1,
    rate: 0.1,
  },
  {
    name: "Shared topics",
    unlockCost: 0,
    baseCost: 400_000,
    costGrowth: 1.2,
    rate: 0.1,
  },
  {
    name: "Secrets",
    unlockCost: 100_000_000_000,
    baseCost: 10_000_000_000,
    costGrowth: 1.35,
    rate: 0.1,
  },
  {
    name: "Dreams",
    unlockCost: 1_000_000_000_000_000,
    baseCost: 100_000_000_000_000,
    costGrowth: 1.6,
    rate: 0.25,
  },
];

/** Bought count needed for the next ascension: 10, then every 25. */
const getMilestone = (ascension: number) => (ascension === 0 ? 10 : ascension * 25);

/** Stats that only boost one producer, in the same order as `PRODUCERS`. */
const PRODUCER_STATS = ["Charm", "Creativity", "Intelligence"] as const;

/** Output multiplier from a producer's ascensions. Each one gives x2 for the first producer, x3 for the second and so on, or 1 more with its stat's milestone. */
export const getAscensionMultiplier = (
  index: number,
  ascension: number,
  stats: Record<Stat, number>,
) => {
  const stat = PRODUCER_STATS.at(index);
  const hasMilestone = stat && stats[stat] >= STAT_MILESTONES[stat].ascensions.level;
  return (index + (hasMilestone ? 3 : 2)) ** ascension;
};

/** Producers bought for free at the start: 1 at level 12 of their stat, and 1 more every 2 levels up to 5 at level 20. */
const getStartingCount = (level: number) => Math.min(5, Math.max(0, Math.floor((level - 10) / 2)));

/** Creates the starting state for all producers, including the free ones from stats. */
export const createProducers = (stats: Record<Stat, number>) =>
  PRODUCERS.map((_, index) => {
    const stat = PRODUCER_STATS.at(index);
    const count = stat ? getStartingCount(stats[stat]) : 0;
    return { amount: count, bought: count, ascension: 0 };
  });

type Producers = ReturnType<typeof createProducers>;

/** How many producers the meeting has revealed. Ascending one reveals the next. Includes ones that aren't permanently unlocked. */
export const getRevealedCount = (producers: Producers) =>
  1 + producers.filter(({ ascension }) => ascension > 0).length;

/** How many producers are shown and produce: revealed and permanently unlocked. */
export const getVisibleCount = (producers: Producers, unlockedProducers: number) =>
  Math.min(unlockedProducers, getRevealedCount(producers));

/** Price of a producer's next purchase. Jumps x3 every 10 bought and x10 every 100. */
const getCost = (index: number, bought: number) =>
  PRODUCERS[index].baseCost *
  PRODUCERS[index].costGrowth ** bought *
  3 ** Math.floor(bought / 10) *
  10 ** Math.floor(bought / 100);

/** Total price of a producer's next purchases. */
export const getTotalCost = (index: number, bought: number, count: number) =>
  sumBy(range(bought, bought + count), (n) => getCost(index, n));

/** Price of a producer's next ascension. Costs 6x the purchase that reached its milestone. */
export const getAscensionCost = (index: number, ascension: number) =>
  6 * getCost(index, getMilestone(ascension) - 1);

/** Patience multiplier for ascending the producer of a stat she dislikes. */
const DISLIKED_ASCENSION_PATIENCE = 2;
/** Patience added on top for ascending the producer of a stat she dislikes. */
const DISLIKED_ASCENSION_EXTRA = 50;
/** Patience added to every ascension when she dislikes fitness. */
const DISLIKED_FITNESS_ASCENSION_EXTRA = 10;

/** Patience needed for a producer's next ascension. Each one costs twice as much as the last. If she dislikes its stat, it's `DISLIKED_ASCENSION_PATIENCE` times more plus `DISLIKED_ASCENSION_EXTRA`. If she dislikes fitness, every ascension costs `DISLIKED_FITNESS_ASCENSION_EXTRA` more. */
export const getAscensionPatience = (index: number, ascension: number, girl: Girl) => {
  const stat = PRODUCER_STATS.at(index);
  const base = 5 * 2 ** ascension;
  const fitnessExtra = girl.dislikes.includes("Fitness") ? DISLIKED_FITNESS_ASCENSION_EXTRA : 0;
  return (
    (stat && girl.dislikes.includes(stat)
      ? base * DISLIKED_ASCENSION_PATIENCE + DISLIKED_ASCENSION_EXTRA
      : base) + fitnessExtra
  );
};

/** Whether enough have been bought for the next ascension. */
export const canAscend = (bought: number, ascension: number) => bought >= getMilestone(ascension);

/** Whether buying this many reaches the next ascension milestone. */
export const reachesMilestone = (bought: number, count: number, ascension: number) =>
  bought + count >= getMilestone(ascension);

/** Options for how many producers to buy at once. */
export const BUY_MODES = ["1", "10", "Smart"];

/** How many to buy at once, never past the next ascension milestone. 0 means it must ascend first. Smart buys as many as affordable, but at least 1. */
export const getBuyCount = (
  buyMode: string,
  index: number,
  bought: number,
  ascension: number,
  interest: number,
) => {
  const limit = Math.max(0, getMilestone(ascension) - bought);
  return buyMode === "Smart"
    ? (range(limit, 0).find((count) => getTotalCost(index, bought, count) <= interest) ??
        Math.min(1, limit))
    : Math.min(Number(buyMode), limit);
};

/** Each stat's feat multiplier on her impression's boost to production: fitness from your records, charm from your happy hour record. */
export const getFeats = (records: number[], happyHourRecord: number) => ({
  Fitness: getFeatMultiplier(records),
  Charm: getCharmMultiplier(happyHourRecord),
});

/** Output per second of each instance. Fitness boosts every producer, charm only jokes, creativity only stories and intelligence only shared topics. */
const getRate = (
  index: number,
  ascension: number,
  stats: Record<Stat, number>,
  girl: Girl,
  feats: Partial<Record<Stat, number>>,
) => {
  const stat = PRODUCER_STATS.at(index);
  return (
    PRODUCERS[index].rate *
    getAscensionMultiplier(index, ascension, stats) *
    getStatMultiplier("Fitness", stats.Fitness, girl, feats.Fitness ?? 1) *
    (stat ? getStatMultiplier(stat, stats[stat], girl, feats[stat] ?? 1) : 1)
  );
};

/** Output multiplier of every producer per tier. */
const TIER_PRODUCTION = 0.05;

/** Total output per second of each producer, in the same order as `PRODUCERS`. Producers that aren't visible give 0. Every producer is multiplied by `TIER_PRODUCTION` per tier and by her tension boost. `feats` come from `getFeats`. */
export const getProduction = (
  producers: Producers,
  stats: Record<Stat, number>,
  girl: Girl,
  paceChanges: number,
  unlockedProducers: number,
  tension: number,
  feats: Partial<Record<Stat, number>>,
) =>
  producers.map(({ amount, ascension }, index) =>
    index < getVisibleCount(producers, unlockedProducers)
      ? amount *
        getRate(index, ascension, stats, girl, feats) *
        getPace(paceChanges) *
        TIER_PRODUCTION ** getTier(girl) *
        getTensionBoost(tension)
      : 0,
  );
