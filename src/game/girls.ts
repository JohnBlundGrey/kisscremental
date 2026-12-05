import { mapValues, random, sample } from "lodash-es";

const NAMES = [
  "Alice",
  "Amara",
  "Camille",
  "Chloe",
  "Elena",
  "Emma",
  "Freya",
  "Hana",
  "Ingrid",
  "Isabel",
  "Jasmine",
  "Leila",
  "Maya",
  "Mei",
  "Nora",
  "Priya",
  "Ruby",
  "Sofia",
  "Yuki",
  "Zoe",
] as const;

const HAIR_COLORS = ["Black", "Blonde", "Red"] as const;

/** All stats the player can level up and girls can prefer, in unlock order. */
export const STATS = ["Fitness", "Charm", "Creativity", "Intelligence"] as const;

/** Name of a stat. */
export type Stat = (typeof STATS)[number];

/** Rolls how impressed a girl is by a stat, in whole percent. Levels raise it, with less effect the higher they get, and each percent above that is 40% as likely as the one before. */
const rollImpression = (level: number) =>
  Math.floor(level ** 0.7 / 3 + Math.log(1 - Math.random()) / Math.log(0.4));

/** Creates a random girl interested in one of the unlocked stats, with her impression of each of your stats. */
export const generateGirl = (
  unlockedStats: number,
  stats: Record<Stat, number>,
) => ({
  name: sample(NAMES),
  age: random(18, 25),
  hairColor: sample(HAIR_COLORS),
  interests: [STATS[random(unlockedStats - 1)]],
  impressions: mapValues(stats, rollImpression),
});

/** A generated girl. */
export type Girl = ReturnType<typeof generateGirl>;

/** Rolls her impression of your charm again and keeps the higher one. */
export const impressWithCharm = (girl: Girl, charm: number) => ({
  ...girl,
  impressions: {
    ...girl.impressions,
    Charm: Math.max(girl.impressions.Charm, rollImpression(charm)),
  },
});
