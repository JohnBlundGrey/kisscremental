import { compact, difference, range, sample } from "lodash-es";
import { hasAchievement } from "./achievements";
import { pickOrder } from "./drinks";
import {
  getGirl,
  getStayBonus,
  type Girl,
  type GirlSlot,
  impress,
  type Place,
  type Stat,
  updateGirls,
} from "./girls";

/** Each place's most girls at once, seconds between new girls arriving before advertising, and the stat she's impressed by there. Arrivals pause while it's full. */
export const PLACE_SETTINGS = {
  Bar: { seats: 3, arrivalSeconds: 120, stat: "Charm" },
  Gym: { seats: 7, arrivalSeconds: 60, stat: "Fitness" },
} satisfies Record<Place, { seats: number; arrivalSeconds: number; stat: Stat }>;

/** Seconds between new girls arriving at a place. Each advertising level makes it 2% shorter at the bar. */
export const getArrivalSeconds = (place: Place, advertising: number) =>
  PLACE_SETTINGS[place].arrivalSeconds * (place === "Bar" ? 0.98 ** advertising : 1);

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

type SeatedGirl = GirlSlot & { seat: number; leaveIn: number };

/** Adds a girl to a place on a free seat. Doesn't check if it's full. */
export const addGirl = (
  girls: SeatedGirl[],
  slot: GirlSlot,
  place: Place,
  savedGirls: Record<string, Girl>,
) => {
  const [seat] = difference(
    range(girls.length + 1),
    girls.map(({ seat }) => seat),
  );
  const leaveIn = getStaySeconds(getGirl(slot, savedGirls), PLACE_SETTINGS[place].stat);
  return [...girls, { ...slot, seat, leaveIn }];
};

/** Chance that a saved girl with the same hair color and archetype arrives instead of a new girl. */
const SAVED_GIRL_CHANCE = 0.5;

/** The girl who arrives at a place: the generated one, or by `SAVED_GIRL_CHANCE` a saved girl with her hair color and archetype whose id isn't among `present`. */
export const pickArrival = (
  girl: Girl,
  savedGirls: Record<string, Girl>,
  present: string[],
): GirlSlot => {
  const matches = Object.keys(savedGirls).filter(
    (id) =>
      savedGirls[id].hairColor === girl.hairColor &&
      savedGirls[id].archetype === girl.archetype &&
      !present.includes(id),
  );
  const girlId = Math.random() < SAVED_GIRL_CHANCE ? sample(matches) : undefined;
  return girlId === undefined ? { girl } : { girlId };
};

/** Hover text for a girl at a place: her name if you've saved her, and her interests with Reading the Room. Undefined if neither. */
export const getPlaceTitle = (
  slot: GirlSlot,
  savedGirls: Record<string, Girl>,
  achievements: boolean[],
) => {
  const girl = getGirl(slot, savedGirls);
  return (
    compact([
      slot.girlId !== undefined && girl.name,
      hasAchievement(achievements, "Reading the Room") &&
        `Interested in ${girl.interests.join(", ")}`,
    ]).join("\n") || undefined
  );
};

/** Advances a place's girls by the given time. Girls whose stay is up leave, and a new one from `generate` arrives when the timer runs out. The timer pauses while all seats are taken. */
export const passPlaceTime = (
  place: Place,
  girls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  nextGirlIn: number,
  seconds: number,
  arrivalSeconds: number,
  generate: () => GirlSlot,
) => {
  const staying = girls
    .map((girl) => ({ ...girl, leaveIn: girl.leaveIn - seconds }))
    .filter(({ leaveIn }) => leaveIn > 0);
  if (staying.length >= PLACE_SETTINGS[place].seats) return { girls: staying, nextGirlIn };
  const arrived = nextGirlIn <= seconds;
  return {
    girls: arrived ? addGirl(staying, generate(), place, savedGirls) : staying,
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

/** Creates the next customer at the counter with a random order, including four-ingredient drinks with Signature Cocktail. Usually anonymous, sometimes the girl on one of the bar's seats. */
export const createCustomer = (barGirls: { seat: number }[], achievements: boolean[]) => ({
  seat: Math.random() < 0.1 ? sample(barGirls)?.seat : undefined,
  order: pickOrder(hasAchievement(achievements, "Signature Cocktail")),
});

/** Rolls the impression of your charm again for the bar girl on `seat`, and keeps the higher one. Does nothing if the seat is empty. */
export const impressBarGirl = (
  barGirls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  seat: number | undefined,
  charm: number,
) =>
  updateGirls(barGirls, savedGirls, (girl, barGirl) =>
    barGirl.seat === seat ? impress(girl, "Charm", charm, 1) : girl,
  );

/** Rolls every gym girl's impression of your fitness again the given number of times, multiplied by `feats`, keeping the highest. */
export const impressGymGirls = (
  gymGirls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  rolls: number,
  fitness: number,
  feats: number,
) =>
  updateGirls(gymGirls, savedGirls, (girl) =>
    range(rolls).reduce((impressed) => impress(impressed, "Fitness", fitness, feats), girl),
  );
