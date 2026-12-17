import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateGirl } from "../game/girls";
import { createMeeting } from "../game/meeting";
import { usePlayerStore } from "./playerStore";

/** Reads the current meeting, which is saved in the browser. Use the actions in `game/actions.ts` to change it. */
export const useMeetingStore = create(
  persist(
    () => ({
      ...createMeeting(
        generateGirl(usePlayerStore.getInitialState().stats, 1, "Bar"),
        usePlayerStore.getInitialState().stats,
        0,
      ),
      active: false,
      /** 0 until the first meeting. */
      peakInterest: 0,
    }),
    {
      name: "kiss-incremental-meeting",
      /** Raise the version to wipe old saves when they no longer fit the state. */
      version: 0,
    },
  ),
);
