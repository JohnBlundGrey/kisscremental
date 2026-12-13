import { difference, isEqual, range, sample } from "lodash-es";
import { hasAchievement } from "./achievements";
import { pickOrder } from "./drinks";
import { type Girl, impress, type Stat } from "./girls";

/** Most girls a place can have at once. */
const SEAT_CAP = 3;

/** Seconds between new girls arriving at a place, before advertising. Pauses while it's full. */
export const ARRIVAL_SECONDS = 120;

/** Seconds between new girls arriving at the bar. Each advertising level makes it 2% shorter. */
export const getArrivalSeconds = (advertising: number) =>
  ARRIVAL_SECONDS * 0.98 ** advertising;

/** Charm needed to buy advertising for the bar. */
export const ADVERTISING_CHARM = 15;

/** Money price of the next advertising level: 50, then x1.15. */
export const getAdvertisingPrice = (advertising: number) =>
  Math.round(50 * 1.15 ** advertising);

/** Seconds a girl stays at a place before leaving. Longer if she's interested in the place's stat. */
const getStaySeconds = (girl: Girl, placeStat: Stat) =>
  girl.interests.includes(placeStat) ? 240 : 180;

type SeatedGirl = { girl: Girl; seat: number; leaveIn: number };

/** Adds a girl to a place on a free seat. `placeStat` is charm for the bar and fitness for the gym. Doesn't check if it's full. */
export const addGirl = (girls: SeatedGirl[], girl: Girl, placeStat: Stat) => {
  const [seat] = difference(
    range(SEAT_CAP),
    girls.map(({ seat }) => seat),
  );
  return [...girls, { girl, seat, leaveIn: getStaySeconds(girl, placeStat) }];
};

/** Advances a place's girls by the given time. Girls whose stay is up leave, and a new one from `generate` arrives when the timer runs out. The timer pauses while it's full. */
export const passPlaceTime = (
  girls: SeatedGirl[],
  nextGirlIn: number,
  seconds: number,
  arrivalSeconds: number,
  placeStat: Stat,
  generate: () => Girl,
) => {
  const staying = girls
    .map((girl) => ({ ...girl, leaveIn: girl.leaveIn - seconds }))
    .filter(({ leaveIn }) => leaveIn > 0);
  if (staying.length >= SEAT_CAP) return { girls: staying, nextGirlIn };
  const arrived = nextGirlIn <= seconds;
  return {
    girls: arrived ? addGirl(staying, generate(), placeStat) : staying,
    nextGirlIn: nextGirlIn - seconds + (arrived ? arrivalSeconds : 0),
  };
};

/** Player score after approaching a girl: doubles and adds 1, up to 100. */
export const getNextPlayerScore = (playerScore: number) =>
  Math.min(100, playerScore * 2 + 1);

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
export const impressBarGirl = (
  barGirls: SeatedGirl[],
  girl: Girl | undefined,
  charm: number,
) =>
  barGirls.map((barGirl) =>
    isEqual(barGirl.girl, girl)
      ? { ...barGirl, girl: impress(barGirl.girl, "Charm", charm) }
      : barGirl,
  );

/** Rolls every gym girl's impression of your fitness again the given number of times, keeping the highest. */
export const impressGymGirls = (gymGirls: SeatedGirl[], rolls: number, fitness: number) =>
  gymGirls.map((gymGirl) => ({
    ...gymGirl,
    girl: range(rolls).reduce((girl) => impress(girl, "Fitness", fitness), gymGirl.girl),
  }));
