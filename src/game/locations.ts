import { difference, isEqual, range, sample } from "lodash-es";
import { pickOrder } from "./drinks";
import { type Girl, impressWithCharm } from "./girls";

/** Most girls the bar can have at once. */
export const BAR_CAP = 3;

/** Seconds between new girls arriving at the bar. If it's full, the girl who has been there longest leaves. */
export const ARRIVAL_SECONDS = 120;

/** Adds a girl to the bar on a free seat. If it's full, the girl who has been there longest leaves and the new one takes her seat. */
export const addBarGirl = (
  barGirls: { girl: Girl; seat: number }[],
  girl: Girl,
) => {
  const staying = barGirls.slice(1 - BAR_CAP);
  const [seat] = difference(
    range(BAR_CAP),
    staying.map(({ seat }) => seat),
  );
  return [...staying, { girl, seat }];
};

/** Player score after approaching a girl: doubles and adds 1, up to 100. */
export const getNextPlayerScore = (playerScore: number) =>
  Math.min(100, playerScore * 2 + 1);

/** Player score lost per second. */
export const PLAYER_SCORE_DECAY = 1 / 10;

/** Charm needed to ask for the bar job. */
export const JOB_CHARM = 5;

/** Money earned from serving a beer, before the order's value. Each charm level raises it by 10%. */
export const getTip = (charm: number) => 1 + 0.1 * charm;

/** Seconds it takes to serve a customer. */
export const SERVE_SECONDS = 3;

/** Creates the next customer at the counter with a random order. Usually anonymous, sometimes one of the girls at the bar. */
export const createCustomer = (barGirls: { girl: Girl }[]) => ({
  girl: Math.random() < 0.1 ? sample(barGirls)?.girl : undefined,
  order: pickOrder(),
});

/** Rolls a bar girl's impression of your charm again and keeps the higher one. Does nothing if she isn't at the bar. */
export const impressBarGirl = (
  barGirls: { girl: Girl; seat: number }[],
  girl: Girl | undefined,
  charm: number,
) =>
  barGirls.map((barGirl) =>
    isEqual(barGirl.girl, girl)
      ? { ...barGirl, girl: impressWithCharm(barGirl.girl, charm) }
      : barGirl,
  );
