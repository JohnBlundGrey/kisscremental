import { useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { isRightMix } from "./drinks";
import { generateGirl, type Stat } from "./girls";
import {
  addBarGirl,
  ARRIVAL_SECONDS,
  createCustomer,
  getNextPlayerScore,
  getTip,
  impressBarGirl,
  PLAYER_SCORE_DECAY,
  SERVE_SECONDS,
} from "./locations";
import {
  createMeeting,
  DRINK_PATIENCE,
  getDetermination,
  getDrinkInterest,
  getDrinkPrice,
  STARTING_INTEREST,
} from "./meeting";
import {
  createProducers,
  getAscensionCost,
  getAscensionPatience,
  getProduction,
  getTotalCost,
  PRODUCERS,
} from "./producers";
import { getLevelCost } from "./stats";

const { setState: setMeeting } = useMeetingStore;
const { setState: setPlayer } = usePlayerStore;

/** Permanently deletes all progress and starts the game over. */
export const resetGame = () => {
  setPlayer(usePlayerStore.getInitialState());
  setMeeting(useMeetingStore.getInitialState());
};

/** Approaches a girl at the bar, who leaves the bar, and starts a meeting with her, replacing the current one. Raises the player score. Unspent determination is lost. */
export const approachGirl = (index: number) => {
  const { barGirls, playerScore, stats } = usePlayerStore.getState();
  setMeeting(createMeeting(barGirls[index].girl, stats, playerScore));
  setPlayer({
    determination: 0,
    barGirls: barGirls.toSpliced(index, 1),
    playerScore: getNextPlayerScore(playerScore),
  });
};

/** Permanently unlocks the next stat without spending determination. Doesn't check the requirements. */
export const unlockStat = () =>
  setPlayer(({ unlockedStats }) => ({ unlockedStats: unlockedStats + 1 }));

/** Spends determination to level up a stat. Doesn't check if it's affordable. */
export const levelUp = (stat: Stat) =>
  setPlayer(({ determination, stats, hasJob }) => ({
    determination: determination - getLevelCost(stats, stat, hasJob),
    stats: { ...stats, [stat]: stats[stat] + 1 },
  }));

/** Changes how many producers to buy at once. Takes one of `BUY_MODES`. */
export const setBuyMode = (buyMode: string) => setPlayer({ buyMode });

/** Spends interest to buy a number of one producer. Doesn't check if it's affordable. */
export const buy = (index: number, count: number) =>
  setMeeting(({ interest, producers }) => {
    const { amount, bought, ascension } = producers[index];
    return {
      interest: interest - getTotalCost(index, bought, count),
      producers: producers.with(index, {
        amount: amount + count,
        bought: bought + count,
        ascension,
      }),
    };
  });

/** Spends interest and patience to ascend a producer. Doesn't check if it's unlocked or affordable. */
export const ascend = (index: number) =>
  setMeeting(({ interest, patienceSpent, producers }) => {
    const { amount, bought, ascension } = producers[index];
    return {
      interest: interest - getAscensionCost(index, ascension),
      patienceSpent: patienceSpent + getAscensionPatience(ascension),
      producers: producers.with(index, {
        amount,
        bought,
        ascension: ascension + 1,
      }),
    };
  });

/** Spends interest to permanently unlock the next producer. Doesn't check if it's affordable. */
export const unlockProducer = () => {
  const { unlockedProducers } = usePlayerStore.getState();
  setMeeting(({ interest }) => ({
    interest: interest - PRODUCERS[unlockedProducers].unlockCost,
  }));
  setPlayer({ unlockedProducers: unlockedProducers + 1 });
};

/** Resets interest and producers to speed up every producer for the rest of the meeting. Unlocks the Locations tab. Doesn't check if enough have been bought. */
export const changePace = () => {
  setMeeting(({ paceChanges }) => ({
    interest: STARTING_INTEREST,
    producers: createProducers(usePlayerStore.getState().stats),
    paceChanges: paceChanges + 1,
  }));
  setPlayer({ locationsUnlocked: true });
};

/** Takes the bar job, which lets the player serve customers and makes charm cheaper to level. Doesn't check the charm requirement. */
export const takeJob = () => setPlayer({ hasJob: true });

/** Starts serving the customer at the counter if the ingredients make their order. They pay when it's done. A wrong mix sends them away unpaid. Doesn't check if already serving. */
export const serve = (ingredients: string[]) =>
  setPlayer(({ barGirls, customer }) =>
    isRightMix(customer.order, ingredients)
      ? { serveTimeLeft: SERVE_SECONDS }
      : { customer: createCustomer(barGirls) },
  );

/** Spends money and interest to buy her a drink, giving back patience up to her max. Doesn't check if it's affordable. */
export const buyDrink = () => {
  const { drinks } = useMeetingStore.getState();
  setPlayer(({ money }) => ({ money: money - getDrinkPrice(drinks) }));
  setMeeting(({ interest, patienceSpent }) => ({
    interest: interest - getDrinkInterest(drinks),
    patienceSpent: Math.max(0, patienceSpent - DRINK_PATIENCE),
    drinks: drinks + 1,
  }));
};

/** Ends the meeting, pays out determination and unlocks the You tab. */
export const endMeeting = () => {
  const { peakInterest } = useMeetingStore.getState();
  setMeeting({ active: false });
  setPlayer(({ determination }) => ({
    youUnlocked: true,
    determination: determination + getDetermination(peakInterest),
  }));
};

/** Advances the game by the given time. Runs the bar, serves the customer and runs the meeting. */
export const tick = (seconds: number) => {
  setPlayer(({ barGirls, nextGirlIn, playerScore, stats, unlockedStats }) => {
    const arrived = nextGirlIn <= seconds;
    return {
      barGirls: arrived
        ? addBarGirl(barGirls, generateGirl(unlockedStats, stats))
        : barGirls,
      nextGirlIn: nextGirlIn - seconds + (arrived ? ARRIVAL_SECONDS : 0),
      playerScore: Math.max(0, playerScore - PLAYER_SCORE_DECAY * seconds),
    };
  });

  if (usePlayerStore.getState().hasJob) {
    setPlayer(({ barGirls, customer, money, serveTimeLeft, stats }) => {
      const served = serveTimeLeft > 0 && serveTimeLeft <= seconds;
      const { order, girl } = customer;
      return {
        serveTimeLeft: Math.max(0, serveTimeLeft - seconds),
        money: served ? money + getTip(stats.Charm) * order.value : money,
        customer: served ? createCustomer(barGirls) : customer,
        barGirls:
          served && order.name !== "Beer"
            ? impressBarGirl(barGirls, girl, stats.Charm)
            : barGirls,
      };
    });
  }

  const state = useMeetingStore.getState();
  const { active, girl, producers, paceChanges } = state;
  if (!active) return;

  const { stats, unlockedProducers } = usePlayerStore.getState();
  const produced = getProduction(
    producers,
    stats,
    girl,
    paceChanges,
    unlockedProducers,
  ).map((perSecond) => perSecond * seconds);
  const interest = state.interest + produced[0];
  setMeeting({
    interest,
    peakInterest: Math.max(state.peakInterest, interest),
    producers: producers.map(({ amount, bought, ascension }, index) => ({
      amount: amount + (produced[index + 1] ?? 0),
      bought,
      ascension,
    })),
  });
};
