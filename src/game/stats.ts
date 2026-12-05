import { sum, sumBy } from "lodash-es";
import { type Girl, type Stat, STATS } from "./girls";

/** Charm level where its buff per level increases. */
const CHARM_BUFF_LEVEL = 5;

/** Milestones that add a new effect to a stat, lowest level first. Each effect is in the rule it changes. */
export const STAT_MILESTONES = {
  Fitness: {
    attraction: { level: 10, description: "Attraction x1.1" },
  },
  Charm: {
    ascensions: { level: 10, description: "Joke ascensions give x3" },
  },
  Creativity: {
    ascensions: { level: 10, description: "Story ascensions give x4" },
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

/** Output multiplier from a stat's level. Her impression of it increases it if she's interested in that stat. */
export const getStatMultiplier = (stat: Stat, level: number, girl: Girl) =>
  1 +
  getStatBuff(stat, level) *
    level *
    (girl.interests.includes(stat) ? 1 + girl.impressions[stat] / 100 : 1);

/** The girl's average impression of your stats, in percent. Her interests count twice. */
export const getAttraction = (stats: Record<Stat, number>, girl: Girl) =>
  ((sum(Object.values(girl.impressions)) +
    sumBy(girl.interests, (stat) => girl.impressions[stat])) /
    (STATS.length + girl.interests.length)) *
  (stats.Fitness >= STAT_MILESTONES.Fitness.attraction.level ? 1.1 : 1);

/** Determination needed to level up a stat, based on its level and the total of all levels. The bar job makes charm 1 cheaper. */
export const getLevelCost = (
  stats: Record<Stat, number>,
  stat: Stat,
  hasJob: boolean,
) =>
  1 +
  Math.floor((sum(Object.values(stats)) + stats[stat]) / 3) -
  (hasJob && stat === "Charm" ? 1 : 0);
