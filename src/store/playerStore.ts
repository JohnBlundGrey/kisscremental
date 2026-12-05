import { mergeWith, range } from "lodash-es";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateGirl } from "../game/girls";
import {
  ARRIVAL_SECONDS,
  BAR_CAP,
  createCustomer,
} from "../game/locations";

const STARTING_STATS = { Fitness: 0, Charm: 0, Creativity: 0, Intelligence: 0 };

/** Reads the progress kept between meetings, which is saved in the browser. Use the actions in `game/actions.ts` to change it. */
export const usePlayerStore = create(
  persist(
    () => ({
      youUnlocked: false,
      locationsUnlocked: false,
      hasJob: false,
      money: 0,
      customer: createCustomer([]),
      /** Seconds left serving the customer. 0 means they're waiting to be served. */
      serveTimeLeft: 0,
      barGirls: range(BAR_CAP).map((seat) => ({
        girl: generateGirl(2, STARTING_STATS),
        seat,
      })),
      /** Seconds until the next girl arrives at the bar. */
      nextGirlIn: ARRIVAL_SECONDS,
      playerScore: 0,
      unlockedProducers: 3,
      unlockedStats: 2,
      determination: 0,
      buyMode: "1",
      stats: STARTING_STATS,
    }),
    {
      name: "kiss-incremental-player",
      /** Raise the version to wipe old saves when they no longer fit the state. */
      version: 0,
      /** Fills in anything missing from old saves, such as new stats. Saved lists replace the initial ones. */
      merge: (saved, initial) =>
        mergeWith({}, initial, saved, (_, value) =>
          Array.isArray(value) ? value : undefined,
        ),
    },
  ),
);
