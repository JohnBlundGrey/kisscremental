import { compact, difference, range, sample, shuffle } from "lodash-es";
import { hasAchievement } from "./achievements";
import { HAPPY_HOUR_CHANCE, HAPPY_HOUR_SERVE_SECONDS } from "./bartending";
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

/** Each place's most girls at once, seconds between new girls arriving before advertising, the stat she's impressed by there, her base stay in seconds, and the stay multiplier minus 1 if she's interested in that stat. Arrivals pause while it's full. */
export const PLACE_SETTINGS = {
  Bar: { seats: 3, arrivalSeconds: 120, stat: "Charm", staySeconds: 180, interestStayBonus: 0.5 },
  Gym: { seats: 7, arrivalSeconds: 60, stat: "Fitness", staySeconds: 180, interestStayBonus: 0.5 },
  Circus: {
    seats: 10,
    arrivalSeconds: 10,
    stat: "Creativity",
    staySeconds: 30,
    interestStayBonus: 1,
  },
} satisfies Record<
  Place,
  { seats: number; arrivalSeconds: number; stat: Stat; staySeconds: number; interestStayBonus: number }
>;

/** Seconds between new girls arriving at a place. Each advertising level makes it 2% shorter at the bar. */
export const getArrivalSeconds = (place: Place, advertising: number) =>
  PLACE_SETTINGS[place].arrivalSeconds * (place === "Bar" ? 0.98 ** advertising : 1);

/** Charm needed to buy advertising for the bar. */
export const ADVERTISING_CHARM = 15;

/** Money price of the next advertising level: 50, then x1.15. */
export const getAdvertisingPrice = (advertising: number) => Math.round(50 * 1.15 ** advertising);

/** Seconds a girl stays at a place before leaving. Multiplied if she's interested in the place's stat, and by her archetype's stay bonus. */
const getStaySeconds = (girl: Girl, place: Place) => {
  const { staySeconds, stat, interestStayBonus } = PLACE_SETTINGS[place];
  return (
    staySeconds *
    (1 + (girl.interests.includes(stat) ? interestStayBonus : 0)) *
    (1 + getStayBonus(girl))
  );
};

type SeatedGirl = GirlSlot & { seat: number; leaveIn: number; drinks: number };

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
  const leaveIn = getStaySeconds(getGirl(slot, savedGirls), place);
  return [...girls, { ...slot, seat, leaveIn, drinks: 0 }];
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

/** Tooltip for a girl at a place: her name if you've saved her, and her interests with Reading the Room. Undefined if neither. */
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
    nextGirlIn: Math.max(0, nextGirlIn - seconds + (arrived ? arrivalSeconds : 0)),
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

/** Seconds it takes to serve a customer outside happy hour. */
const SERVE_SECONDS = 3;

/** Seconds it takes to serve a customer, shorter during happy hour. */
export const getServeSeconds = (happyHour: boolean) =>
  happyHour ? HAPPY_HOUR_SERVE_SECONDS : SERVE_SECONDS;

/** Chance a bar girl comes up as the next customer before her first drink. */
const FIRST_DRINK_CHANCE = 0.5;
/** Her chance is multiplied by this for each drink she's had. */
const DRINK_CHANCE_DROP = 0.2;
/** Share her chance grows by per point of charm impression. It counts twice if she's interested in charm, and not at all if she dislikes it. */
const CHARM_CHANCE = 0.02;

/** Chance the bar girl comes up as the next customer. */
const getCustomerChance = (girl: Girl, drinks: number) =>
  FIRST_DRINK_CHANCE *
  DRINK_CHANCE_DROP ** drinks *
  (1 +
    CHARM_CHANCE *
      girl.impressions.Charm *
      (girl.interests.includes("Charm") ? 2 : girl.dislikes.includes("Charm") ? 0 : 1));

/** Creates the next customer at the counter with a random order, including four-ingredient drinks with Signature Cocktail. Each bar girl, in random order, comes up by her chance, raised during happy hour; if none does, it's anonymous. */
export const createCustomer = (
  barGirls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  achievements: boolean[],
  happyHour: boolean,
) => ({
  seat: shuffle(barGirls).find(
    (barGirl) =>
      Math.random() <
      getCustomerChance(getGirl(barGirl, savedGirls), barGirl.drinks) *
        (happyHour ? HAPPY_HOUR_CHANCE : 1),
  )?.seat,
  order: pickOrder(hasAchievement(achievements, "Signature Cocktail")),
});

/** Counts a drink for the bar girl on `seat`, served right or not. Does nothing if the seat is empty. */
export const addDrink = (barGirls: SeatedGirl[], seat: number | undefined) =>
  barGirls.map((barGirl) =>
    barGirl.seat === seat ? { ...barGirl, drinks: barGirl.drinks + 1 } : barGirl,
  );

/** Rolls the impression of your charm again the given number of times for the bar girl on `seat`, keeping the highest. Does nothing if the seat is empty. */
export const impressBarGirl = (
  barGirls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  seat: number | undefined,
  rolls: number,
  charm: number,
) =>
  updateGirls(barGirls, savedGirls, (girl, barGirl) =>
    barGirl.seat === seat
      ? range(rolls).reduce((impressed) => impress(impressed, "Charm", charm), girl)
      : girl,
  );

/** Rolls every gym girl's impression of your fitness again the given number of times, keeping the highest. */
export const impressGymGirls = (
  gymGirls: SeatedGirl[],
  savedGirls: Record<string, Girl>,
  rolls: number,
  fitness: number,
) =>
  updateGirls(gymGirls, savedGirls, (girl) =>
    range(rolls).reduce((impressed) => impress(impressed, "Fitness", fitness), girl),
  );
