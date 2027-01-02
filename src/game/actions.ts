import { compact, mapValues } from "lodash-es";
import { useMeetingStore } from "../store/meetingStore";
import { usePlayerStore } from "../store/playerStore";
import { type AchievementName, addAchievements, hasAchievement } from "./achievements";
import { getDrinkExp, getHappyHourSeconds, HAPPY_HOUR_TIPS } from "./bartending";
import { sendMeetingEndChains } from "./messages";
import { getPaceAchievements } from "./pace";
import { ALEX } from "./tailored";
import { isRightMix } from "./drinks";
import { generateGirl, getGirl, type Girl, type Place, PLACES, type Stat } from "./girls";
import {
  addDrink,
  createCustomer,
  getAdvertisingPrice,
  getArrivalSeconds,
  getNextPlayerScore,
  getTip,
  getPlayerScoreDecay,
  getServeSeconds,
  impressBarGirl,
  impressGymGirls,
  passPlaceTime,
  pickArrival,
} from "./locations";
import {
  createMeeting,
  DRINK_PATIENCE,
  DRINK_PRICE,
  getDetermination,
  getDrinkInterest,
  getMaxPatience,
  getPacePatience,
  STARTING_INTEREST,
} from "./meeting";
import {
  createProducers,
  getAscensionCost,
  getAscensionPatience,
  getFeats,
  getProduction,
  getTotalCost,
  PRODUCERS,
} from "./producers";
import { getLevelCost } from "./stats";
import { getTensionRate, rollActionPatience, type TensionAction } from "./tension";
import { BANK_CAP, BANK_RATE, getBankedSeconds } from "./timeBank";
import {
  addExp,
  getFatiguePerEnergy,
  getFitnessRolls,
  passTrainingTime,
  REP_SECONDS,
} from "./training";

const { setState: setMeeting } = useMeetingStore;
const { setState: setPlayer } = usePlayerStore;

/** Permanently deletes all progress and starts the game over. */
export const resetGame = () => {
  setPlayer(usePlayerStore.getInitialState());
  setMeeting(useMeetingStore.getInitialState());
};

/** The girl in the current meeting. */
const getMeetingGirl = () =>
  getGirl(useMeetingStore.getState(), usePlayerStore.getState().savedGirls);

/** Approaches a girl at the bar or the gym, who leaves, and starts a meeting with her, replacing the current one. With a saved girl, you already have her number. Raises that place's player score. Unspent determination is lost. */
export const approachGirl = (place: Place, index: number) => {
  const { placeGirls, playerScores, savedGirls, stats } = usePlayerStore.getState();
  const slot = placeGirls[place][index];
  const keptActions = slot.girlId === undefined ? [] : ["Ask for her number"];
  setMeeting({
    ...createMeeting(slot, place, savedGirls, stats, playerScores[place]),
    usedActions: keptActions,
    keptActions,
  });
  setPlayer({
    determination: 0,
    placeGirls: { ...placeGirls, [place]: placeGirls[place].toSpliced(index, 1) },
    playerScores: { ...playerScores, [place]: getNextPlayerScore(playerScores[place]) },
  });
};

/** Permanently unlocks the next stat without spending determination. Doesn't check the requirements. */
export const unlockStat = () =>
  setPlayer(({ unlockedStats }) => ({ unlockedStats: unlockedStats + 1 }));

/** Spends determination to level up a stat. Doesn't check if it's affordable. */
export const levelUp = (stat: Stat) =>
  setPlayer(({ determination, stats, hasJob, strength }) => ({
    determination: determination - getLevelCost(stats, stat, hasJob, strength),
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
      patienceSpent: patienceSpent + getAscensionPatience(index, ascension, getMeetingGirl()),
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

/** Resets interest and producers to speed up every producer for the rest of the meeting, and gives back patience from the creativity milestone. Unlocks the Locations tab and any achievements reached. Doesn't check if enough have been bought. */
export const changePace = () => {
  const { paceChanges, patienceSpent } = useMeetingStore.getState();
  const { stats } = usePlayerStore.getState();
  const girl = getMeetingGirl();
  setMeeting({
    interest: STARTING_INTEREST,
    patienceSpent: Math.max(0, patienceSpent - getPacePatience(stats, girl)),
    producers: createProducers(stats),
    paceChanges: paceChanges + 1,
    lastAction: undefined,
  });
  setPlayer({ locationsUnlocked: true });
  earnAchievements(getPaceAchievements(girl, paceChanges + 1));
};

/** Marks the named achievements as earned, and flags them as new if any weren't already. */
const earnAchievements = (names: AchievementName[]) =>
  setPlayer(({ achievements, newAchievement }) => ({
    achievements: addAchievements(achievements, names),
    newAchievement: newAchievement || names.some((name) => !hasAchievement(achievements, name)),
  }));

/** Marks new achievements as seen. */
export const seeAchievements = () => setPlayer({ newAchievement: false });

/** Takes the bar job, which lets the player serve customers and makes charm cheaper to level. Doesn't check the charm requirement. */
export const takeJob = () => setPlayer({ hasJob: true });

/** Spends money on the next advertising level, making girls arrive at the bar faster. Doesn't check the charm requirement or if it's affordable. */
export const buyAdvertising = () =>
  setPlayer(({ advertising, money }) => ({
    advertising: advertising + 1,
    money: money - getAdvertisingPrice(advertising),
  }));

/** Starts serving the customer at the counter if the ingredients make their order. They pay when it's done. A wrong mix sends them away unpaid and resets the happy hour combo. Doesn't check if already serving. */
export const serve = (ingredients: string[]) =>
  setPlayer(({ achievements, placeGirls, customer, savedGirls, happyHourLeft }) => {
    if (isRightMix(customer.order, ingredients))
      return { serveTimeLeft: getServeSeconds(happyHourLeft > 0) };
    const Bar = addDrink(placeGirls.Bar, customer.seat);
    return {
      happyHourCombo: 0,
      placeGirls: { ...placeGirls, Bar },
      customer: createCustomer(Bar, savedGirls, achievements, happyHourLeft > 0),
    };
  });

/** Spends money and interest to buy her a drink, giving back patience up to her max. Doesn't check if it's affordable. */
export const buyDrink = () => {
  const { drinks } = useMeetingStore.getState();
  setPlayer(({ money }) => ({ money: money - DRINK_PRICE }));
  setMeeting(({ interest, patienceSpent }) => ({
    interest: interest - getDrinkInterest(drinks),
    patienceSpent: Math.max(0, patienceSpent - DRINK_PATIENCE),
    drinks: drinks + 1,
  }));
};

/** Spends a rolled amount of patience on a tension action, which adds its tension income. If the roll is more than her patience left, it empties her patience and fails. Succeeding with a girl who dislikes its stat earns its achievement. Getting her number saves her. Doesn't check if it's already used or allowed. */
export const doTensionAction = (action: TensionAction) => {
  const { stats } = usePlayerStore.getState();
  const { patienceSpent, peakInterest, usedActions, failedActions } = useMeetingStore.getState();
  const girl = getMeetingGirl();
  const maxPatience = getMaxPatience(stats, girl);
  const cost = rollActionPatience(action, peakInterest, girl);
  if (patienceSpent + cost > maxPatience) {
    setMeeting({ patienceSpent: maxPatience, failedActions: [...failedActions, action.name] });
    return;
  }
  setMeeting({
    patienceSpent: patienceSpent + cost,
    usedActions: [...usedActions, action.name],
    lastAction: action.name,
  });
  if (action.achievement && girl.dislikes.includes(action.stat))
    earnAchievements([action.achievement]);
  if (action.name === "Ask for her number") saveGirl(girl);
};

/** Gives the girl in the meeting an id and moves her to the phone's contacts, unlocking her profile image. Doesn't check if she's already saved. */
const saveGirl = (girl: Girl) => {
  const girlId = crypto.randomUUID();
  setPlayer(({ savedGirls }) => ({
    savedGirls: { ...savedGirls, [girlId]: { ...girl, images: { ...girl.images, profile: true } } },
  }));
  setMeeting({ girl: undefined, girlId });
};

/** Starts a set with the given plates on the bar. Doesn't check if already lifting. */
export const startSet = (plates: number[]) =>
  setPlayer({
    lifting: true,
    liftPlates: plates,
    reps: 0,
    nextRepIn: REP_SECONDS,
  });

/** Spends all your energy on a happy hour, longer with more energy and bartending. Gains fatigue like lifting does. Replaces the customer, cancelling any serve. Doesn't check if one is on or if you're lifting. */
export const startHappyHour = () =>
  setPlayer(({ achievements, bartending, energy, fatigue, placeGirls, savedGirls, stamina }) => ({
    customer: createCustomer(placeGirls.Bar, savedGirls, achievements, true),
    serveTimeLeft: 0,
    happyHourLeft: getHappyHourSeconds(energy, bartending),
    happyHourCombo: 0,
    energy: 0,
    fatigue: fatigue + energy * getFatiguePerEnergy(stamina),
  }));

/** Ends the meeting, pays out determination, unlocks the You tab, adds Alex to your contacts and sends saved girls the messages it triggers. */
export const endMeeting = () => {
  const { peakInterest } = useMeetingStore.getState();
  const girl = getMeetingGirl();
  setMeeting({ active: false });
  setPlayer(({ achievements, determination, savedGirls, chats }) => {
    const withAlex = { alex: ALEX, ...savedGirls };
    return {
      youUnlocked: true,
      determination: determination + getDetermination(peakInterest, girl),
      savedGirls: withAlex,
      chats: sendMeetingEndChains(withAlex, chats, achievements),
    };
  });
};

/** Shows the next message in her chat. An image is unlocked and becomes her contact image, and the place it unlocks is unlocked. Doesn't check if there is one. */
export const readMessage = (girlId: string) =>
  setPlayer(({ chats, savedGirls }) => {
    const chat = chats[girlId];
    const message = chat.messages[chat.read];
    const girl = savedGirls[girlId];
    return {
      chats: { ...chats, [girlId]: { ...chat, read: chat.read + 1 } },
      ...("image" in message && {
        savedGirls: {
          ...savedGirls,
          [girlId]: {
            ...girl,
            images: { ...girl.images, [message.image]: true },
            pickedImage: message.image,
          },
        },
      }),
      ...(message.unlocks === "Circus" && { circusUnlocked: true }),
    };
  });

/** Adds seconds spent away to the time bank at `BANK_RATE`, up to `BANK_CAP`. */
export const bankTime = (seconds: number) =>
  setPlayer(({ timeBank }) => ({
    timeBank: Math.min(BANK_CAP, timeBank + seconds * BANK_RATE),
    lastSeen: Date.now(),
  }));

/** Sets how fast waiting passes, spending the time bank. Takes one of `SPEEDS`. */
export const setSpeed = (speed: number) => setPlayer({ speed });

/** Advances the game by the given time. Runs the bar and the gym, training, serves the customer and runs the meeting. A customer who leaves the bar is replaced, as if you got her drink wrong. Above speed 1, things you wait for run faster and spend the time bank, and the speed drops back to 1 when it runs out. */
export const tick = (seconds: number) => {
  const { speed, timeBank } = usePlayerStore.getState();
  const banked = getBankedSeconds(seconds, speed, timeBank);
  const waitSeconds = seconds + banked;
  if (speed > 1) setPlayer({ timeBank: timeBank - banked, speed: timeBank > banked ? speed : 1 });
  setPlayer((state) => {
    const { achievements, advertising, customer, happyHourLeft, playerScores, savedGirls, stats } =
      state;
    const meeting = useMeetingStore.getState();
    // Checked before arrivals, which can take her seat.
    const customerLeft =
      customer.seat !== undefined &&
      !state.placeGirls.Bar.some(
        ({ seat, leaveIn }) => seat === customer.seat && leaveIn > waitSeconds,
      );
    const placeGirls = { ...state.placeGirls };
    const nextGirlIn = { ...state.nextGirlIn };
    // Each place runs after the ones before it, so its arrivals see their new girls.
    for (const place of PLACES) {
      const present = compact([
        meeting.active && meeting.girlId,
        ...Object.values(placeGirls).flatMap((girls) => girls.map(({ girlId }) => girlId)),
      ]);
      const passed = passPlaceTime(
        place,
        placeGirls[place],
        savedGirls,
        nextGirlIn[place],
        waitSeconds,
        getArrivalSeconds(place, advertising),
        () => pickArrival(generateGirl(stats, place), savedGirls, present),
      );
      placeGirls[place] = passed.girls;
      nextGirlIn[place] = passed.nextGirlIn;
    }
    return {
      lastSeen: Date.now(),
      placeGirls,
      nextGirlIn,
      playerScores: mapValues(playerScores, (score) =>
        Math.max(0, score - getPlayerScoreDecay(achievements) * waitSeconds),
      ),
      ...(customerLeft && {
        customer: createCustomer(placeGirls.Bar, savedGirls, achievements, happyHourLeft > 0),
        serveTimeLeft: 0,
      }),
    };
  });
  setPlayer((state) => {
    const training = passTrainingTime(state, seconds, waitSeconds);
    if (!state.lifting || training.lifting !== false) return training;
    const impressed = impressGymGirls(
      state.placeGirls.Gym,
      state.savedGirls,
      getFitnessRolls(state.liftPlates, state.reps),
      state.stats.Fitness,
    );
    return {
      ...training,
      placeGirls: { ...state.placeGirls, Gym: impressed.slots },
      savedGirls: impressed.savedGirls,
    };
  });

  if (usePlayerStore.getState().hasJob) {
    setPlayer((state) => {
      const {
        achievements,
        bartending,
        bartendingExp,
        happyHourLeft,
        happyHourCombo,
        happyHourRecord,
        placeGirls,
        customer,
        money,
        savedGirls,
        serveTimeLeft,
        stats,
      } = state;
      const served = serveTimeLeft > 0 && serveTimeLeft <= seconds;
      const { order, seat } = customer;
      const happyHour = happyHourLeft > 0;
      const nextHappyHourLeft = Math.max(0, happyHourLeft - seconds);
      const combo =
        served && happyHour ? happyHourCombo + order.ingredients.length : happyHourCombo;
      const happyHourState = {
        happyHourLeft: nextHappyHourLeft,
        happyHourCombo: combo,
        happyHourRecord:
          happyHour && nextHappyHourLeft === 0 ? Math.max(happyHourRecord, combo) : happyHourRecord,
      };
      if (!served) {
        return { serveTimeLeft: Math.max(0, serveTimeLeft - seconds), ...happyHourState };
      }
      const impressed = impressBarGirl(placeGirls.Bar, savedGirls, seat, order.rolls, stats.Charm);
      const Bar = addDrink(impressed.slots, seat);
      const [newBartending, newBartendingExp] = addExp(
        bartending,
        bartendingExp + (happyHour ? getDrinkExp(order.points, combo) : 0),
      );
      return {
        serveTimeLeft: 0,
        ...happyHourState,
        bartending: newBartending,
        bartendingExp: newBartendingExp,
        money: money + getTip(stats.Charm) * order.value * (happyHour ? HAPPY_HOUR_TIPS : 1),
        customer: createCustomer(Bar, impressed.savedGirls, achievements, happyHour),
        placeGirls: { ...placeGirls, Bar },
        savedGirls: impressed.savedGirls,
      };
    });
  }

  const state = useMeetingStore.getState();
  const { active, producers, paceChanges, tension, usedActions } = state;
  if (!active) return;
  const girl = getMeetingGirl();

  const { achievements, happyHourRecord, records, stats, unlockedProducers } =
    usePlayerStore.getState();
  const produced = getProduction(
    producers,
    stats,
    girl,
    paceChanges,
    unlockedProducers,
    tension,
    getFeats(records, happyHourRecord),
  ).map((perSecond) => perSecond * waitSeconds);
  const interest = state.interest + produced[0];
  setMeeting({
    interest,
    peakInterest: Math.max(state.peakInterest, interest),
    tension:
      tension + getTensionRate(usedActions, stats, girl, achievements, paceChanges) * waitSeconds,
    producers: producers.map(({ amount, bought, ascension }, index) => ({
      amount: amount + (produced[index + 1] ?? 0),
      bought,
      ascension,
    })),
  });
};
