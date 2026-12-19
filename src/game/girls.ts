import { mapValues, random, sample, sum, without } from "lodash-es";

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

/** Places where girls can be met. */
export const PLACES = ["Bar", "Gym"] as const;

/** A place where girls can be met. */
export type Place = (typeof PLACES)[number];

type Archetype = {
  name: string;
  /** Higher tiers have less patience and pay more determination. Normal girls are tier 0. */
  tier: number;
  /** Chance that a girl arriving at the place is this archetype. */
  spawnChance: Partial<Record<Place, number>>;
  /** How likely each stat is as her interest, relative to unlisted stats at 1. */
  interestWeights: Partial<Record<Stat, number>>;
  /** Added to her stay at a place, as a share of the base stay. */
  stayBonus: number;
};

/** Stat a normal girl at the place has as her interest 75% of the time. */
const PLACE_FAVORED: Partial<Record<Place, Stat>> = { Gym: "Fitness" };

/** Archetypes other than normal, which is what a girl is when none of these roll. */
const ARCHETYPES = [
  {
    name: "Climber",
    tier: 1,
    spawnChance: { Gym: 0.1 },
    interestWeights: { Fitness: 4 },
    stayBonus: 1,
  },
] satisfies Archetype[];

/** Picks an archetype for a girl arriving at the place, or none for a normal girl. */
const rollArchetype = (place: Place) =>
  ARCHETYPES.find(({ spawnChance }: Archetype) => Math.random() < (spawnChance[place] ?? 0));

/** Picks a stat as her interest, weighted by `interestWeights`. */
const pickInterest = ({ interestWeights }: Archetype) => {
  const weights = STATS.map((stat) => interestWeights[stat] ?? 1);
  let roll = Math.random() * sum(weights);
  return STATS.find((_, index) => (roll -= weights[index]) < 0) ?? STATS[0];
};

/** Rolls how impressed a girl is by a stat, in percent with one decimal. Levels raise it, with less effect the higher they get, and each percent above that is 40% as likely as the one before. The result is multiplied by `feats`. */
const rollImpression = (level: number, feats: number) =>
  Math.floor((level ** 0.7 / 3 + Math.log(1 - Math.random()) / Math.log(0.4)) * feats * 10) / 10;

/** Creates a random girl arriving at the place, interested in one stat, with her impression of each of your stats. `fitnessFeats` multiplies her fitness impression. A normal girl leans towards the place's favored stat and has no dislikes; other archetypes use their own weights and dislike one stat she isn't interested in. */
export const generateGirl = (stats: Record<Stat, number>, fitnessFeats: number, place: Place) => {
  const archetype = rollArchetype(place);
  const favored = PLACE_FAVORED[place];
  const interest = archetype
    ? pickInterest(archetype)
    : favored && Math.random() < 0.75
      ? favored
      : sample(STATS);
  const others = without(STATS, interest);
  return {
    name: sample(NAMES),
    age: random(18, 25),
    hairColor: sample(HAIR_COLORS),
    archetype: archetype?.name ?? "Normal",
    interests: [interest],
    dislikes: archetype ? [others[random(others.length - 1)]] : [],
    impressions: mapValues(stats, (level, stat) =>
      rollImpression(level, stat === "Fitness" ? fitnessFeats : 1),
    ),
    /** Images of her you've unlocked. */
    images: [] as UnlockableImage[],
  };
};

/** Images of a girl that can be unlocked. */
export type UnlockableImage = "profile";

/** Whether two girls are the same person, even if her impressions have changed. */
export const isSameGirl = (a: Girl, b: Girl) =>
  a.name === b.name && a.age === b.age && a.hairColor === b.hairColor && a.archetype === b.archetype;

/** A generated girl. */
export type Girl = ReturnType<typeof generateGirl>;

/** Her archetype's tier, or 0 for a normal girl. */
export const getTier = ({ archetype }: Girl) =>
  ARCHETYPES.find(({ name }) => name === archetype)?.tier ?? 0;

/** Her archetype's stay bonus, or 0 for a normal girl. */
export const getStayBonus = ({ archetype }: Girl) =>
  ARCHETYPES.find(({ name }) => name === archetype)?.stayBonus ?? 0;

/** Rolls her impression of one of your stats again, multiplied by `feats`, and keeps the higher one. */
export const impress = (girl: Girl, stat: Stat, level: number, feats: number) => ({
  ...girl,
  impressions: {
    ...girl.impressions,
    [stat]: Math.max(girl.impressions[stat], rollImpression(level, feats)),
  },
});
