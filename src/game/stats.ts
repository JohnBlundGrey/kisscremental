import { sum, sumBy } from "lodash-es";
import { type Girl, type Stat, STATS } from "./girls";

/** Charm level where its buff per level increases. */
const CHARM_BUFF_LEVEL = 5;

/** Milestones that add a new effect to a stat, lowest level first. Each effect is in the rule it changes. */
export const STAT_MILESTONES = {
  Fitness: {
    attraction: { level: 10, description: "Impressions give more patience" },
  },
  Charm: {
    ascensions: { level: 10, description: "Joke ascensions give x3" },
  },
  Creativity: {
    ascensions: { level: 10, description: "Story ascensions give x4" },
    pacePatience: {
      level: 15,
      description: "Changes of pace give back 10% of max patience",
    },
  },
  Intelligence: {
    ascensions: { level: 10, description: "Shared topic ascensions give x5" },
  },
};

/** Determination and number of unlocked producers needed to unlock each stat. The determination isn't spent. */
export const STAT_UNLOCKS = {
  Fitness: { cost: 0, producers: 0 },
  Charm: { cost: 0, producers: 0 },
  Creativity: { cost: 10, producers: 4 },
  Intelligence: { cost: 14, producers: 5 },
};

const STAT_BUFFS = {
  Fitness: 0.05,
  Charm: 0.2,
  Creativity: 0.2,
  Intelligence: 0.2,
};

/** Buff per level of a stat at the given level, as a fraction of base output. */
export const getStatBuff = (stat: Stat, level: number) =>
  stat === "Charm" && level >= CHARM_BUFF_LEVEL ? 0.25 : STAT_BUFFS[stat];

/** Share of fitness's boost left when she dislikes fitness. */
const DISLIKED_FITNESS_BOOST = 0.5;

/** Output multiplier from a stat's level. Her impression of it increases it, times `feat`, if she's interested in that stat, and only `DISLIKED_FITNESS_BOOST` of a fitness boost is left if she dislikes fitness. */
export const getStatMultiplier = (stat: Stat, level: number, girl: Girl, feat: number) =>
  1 +
  getStatBuff(stat, level) *
    level *
    (girl.interests.includes(stat) ? 1 + (girl.impressions[stat] / 100) * feat : 1) *
    (stat === "Fitness" && girl.dislikes.includes(stat) ? DISLIKED_FITNESS_BOOST : 1);

/** Patience doublings per impression to the power of `IMPRESSION_POWER`. */
const IMPRESSION_DOUBLINGS = 0.4;
/** How much faster high impressions double patience than low ones. */
const IMPRESSION_POWER = 1.71;
/** Impression multiplier for a stat she's interested in. */
const INTEREST_IMPRESSION = 1.15;

/** Doublings of her patience: log2 of the mean of 2^doublings over her impressions of your stats, computed so it never overflows. Her interests count `INTEREST_IMPRESSION` times, and the fitness milestone gives every impression x1.1 doublings. */
export const getPatienceDoublings = (stats: Record<Stat, number>, girl: Girl) => {
  const perImpression =
    IMPRESSION_DOUBLINGS * (stats.Fitness >= STAT_MILESTONES.Fitness.attraction.level ? 1.1 : 1);
  const doublings = STATS.map(
    (stat) =>
      perImpression *
      ((girl.interests.includes(stat) ? INTEREST_IMPRESSION : 1) * girl.impressions[stat]) **
        IMPRESSION_POWER,
  );
  const top = Math.max(...doublings);
  return top + Math.log2(sumBy(doublings, (doubling) => 2 ** (doubling - top)) / STATS.length);
};

/** Her attraction to you: her impressions averaged the way they make patience, on the impression scale. A high impression she cares about counts for more than a high average. */
export const getAttraction = (stats: Record<Stat, number>, girl: Girl) =>
  (getPatienceDoublings(stats, girl) / IMPRESSION_DOUBLINGS) ** (1 / IMPRESSION_POWER);

/** Strength levels per 1 less fitness level cost. */
const STRENGTH_PER_FITNESS_DISCOUNT = 15;

/** Determination needed to level up a stat, based on its level and the total of all levels. The bar job makes charm 1 cheaper, and every `STRENGTH_PER_FITNESS_DISCOUNT` strength makes fitness 1 cheaper. At least 1. */
export const getLevelCost = (
  stats: Record<Stat, number>,
  stat: Stat,
  hasJob: boolean,
  strength: number,
) =>
  Math.max(
    1,
    1 +
      Math.floor((sum(Object.values(stats)) + stats[stat]) / 3) -
      (hasJob && stat === "Charm" ? 1 : 0) -
      (stat === "Fitness" ? Math.floor(strength / STRENGTH_PER_FITNESS_DISCOUNT) : 0),
  );
