import { compact, difference, isEqual, range, sample } from "lodash-es";
import { hasAchievement } from "./achievements";
import { pickOrder } from "./drinks";
import { getStayBonus, type Girl, impress, isSameGirl, type Stat } from "./girls";

/** Most girls the bar can have at once. */
export const BAR_SEATS = 3;
/** Most girls the gym can have at once. */
export const GYM_SEATS = 7;

/** Seconds between new girls arriving at the bar, before advertising. Pauses while it's full. */
export const ARRIVAL_SECONDS = 120;
/** Seconds between new girls arriving at the gym. Pauses while it's full. */
export const GYM_ARRIVAL_SECONDS = 60;

/** Seconds between new girls arriving at the bar. Each advertising level makes it 2% shorter. */
export const getArrivalSeconds = (advertising: number) => ARRIVAL_SECONDS * 0.98 ** advertising;

/** Charm needed to buy advertising for the bar. */
export const ADVERTISING_CHARM = 15;

/** Money price of the next advertising level: 50, then x1.15. */
export const getAdvertisingPrice = (advertising: number) => Math.round(50 * 1.15 ** advertising);

const BASE_STAY_SECONDS = 180;
/** Added to the stay when she's interested in the place's stat, as a share of the base stay. */
const INTEREST_STAY_BONUS = 0.5;

/** Seconds a girl stays at a place before leaving. Longer if she's interested in the place's stat, and by her archetype's stay bonus. */
const getStaySeconds = (girl: Girl, placeStat: Stat) =>
  BASE_STAY_SECONDS *
  (1 + (girl.interests.includes(placeStat) ? INTEREST_STAY_BONUS : 0) + getStayBonus(girl));

type SeatedGirl = { girl: Girl; seat: number; leaveIn: number };

/** Adds a girl to a place on a free seat. `placeStat` is charm for the bar and fitness for the gym. Doesn't check if it's full. */
export const addGirl = (girls: SeatedGirl[], girl: Girl, placeStat: Stat) => {
  const [seat] = difference(
    range(girls.length + 1),
    girls.map(({ seat }) => seat),
  );
  return [...girls, { girl, seat, leaveIn: getStaySeconds(girl, placeStat) }];
};

/** Chance that a saved girl with the same hair color and archetype arrives instead of a new girl. */
const SAVED_GIRL_CHANCE = 0.5;

/** The girl who arrives at a place: the generated one, or by `SAVED_GIRL_CHANCE` a saved girl with her hair color and archetype who isn't among `present`. */
export const pickArrival = (girl: Girl, savedGirls: Girl[], present: Girl[]) => {
  const matches = savedGirls.filter(
    (saved) =>
      saved.hairColor === girl.hairColor &&
      saved.archetype === girl.archetype &&
      !present.some((other) => isSameGirl(other, saved)),
  );
  return (Math.random() < SAVED_GIRL_CHANCE && sample(matches)) || girl;
};

/** Hover text for a girl at a place: her name if you've saved her, and her interests with Reading the Room. Undefined if neither. */
export const getPlaceTitle = (girl: Girl, savedGirls: Girl[], achievements: boolean[]) =>
  compact([
    savedGirls.some((saved) => isSameGirl(saved, girl)) && girl.name,
    hasAchievement(achievements, "Reading the Room") && `Interested in ${girl.interests.join(", ")}`,
  ]).join("\n") || undefined;

/** Advances a place's girls by the given time. Girls whose stay is up leave, and a new one from `generate` arrives when the timer runs out. The timer pauses while all `seats` are taken. */
export const passPlaceTime = (
  girls: SeatedGirl[],
  nextGirlIn: number,
  seconds: number,
  arrivalSeconds: number,
  seats: number,
  placeStat: Stat,
  generate: () => Girl,
) => {
  const staying = girls
    .map((girl) => ({ ...girl, leaveIn: girl.leaveIn - seconds }))
    .filter(({ leaveIn }) => leaveIn > 0);
  if (staying.length >= seats) return { girls: staying, nextGirlIn };
  const arrived = nextGirlIn <= seconds;
  return {
    girls: arrived ? addGirl(staying, generate(), placeStat) : staying,
    nextGirlIn: nextGirlIn - seconds + (arrived ? arrivalSeconds : 0),
  };
};

/** Player score after approaching a girl: doubles and adds 1, up to 100. */
export const getNextPlayerScore = (playerScore: number) => Math.min(100, playerScore * 2 + 1);

/** Player score lost per second: 1 per 30 seconds, or 1 per 20 with Casanova. */
export const getPlayerScoreDecay = (achievements: boolean[]) =>
  hasAchievement(achievements, "Casanova") ? 1 / 20 : 1 / 30;

/** Charm needed to ask for the bar job. */
export const JOB_CHARM = 5;

/** Money earned from serving a beer, before the order's value. Each charm level raises it by 10%. */
export const getTip = (charm: number) => 1 + 0.1 * charm;

/** Seconds it takes to serve a customer. */
export const SERVE_SECONDS = 3;

/** Creates the next customer at the counter with a random order, including four-ingredient drinks with Signature Cocktail. Usually anonymous, sometimes one of the girls at the bar. */
export const createCustomer = (barGirls: { girl: Girl }[], achievements: boolean[]) => ({
  girl: Math.random() < 0.1 ? sample(barGirls)?.girl : undefined,
  order: pickOrder(hasAchievement(achievements, "Signature Cocktail")),
});

/** Rolls a bar girl's impression of your charm again and keeps the higher one. Does nothing if she isn't at the bar. */
export const impressBarGirl = (barGirls: SeatedGirl[], girl: Girl | undefined, charm: number) =>
  barGirls.map((barGirl) =>
    isEqual(barGirl.girl, girl)
      ? { ...barGirl, girl: impress(barGirl.girl, "Charm", charm, 1) }
      : barGirl,
  );

/** Rolls every gym girl's impression of your fitness again the given number of times, multiplied by `feats`, keeping the highest. */
export const impressGymGirls = (
  gymGirls: SeatedGirl[],
  rolls: number,
  fitness: number,
  feats: number,
) =>
  gymGirls.map((gymGirl) => ({
    ...gymGirl,
    girl: range(rolls).reduce((girl) => impress(girl, "Fitness", fitness, feats), gymGirl.girl),
  }));
