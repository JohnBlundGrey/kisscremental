import { useEffect } from "react";
import { usePlayerStore } from "../store/playerStore";
import { bankTime, tick } from "./actions";
import { AWAY_SECONDS } from "./timeBank";

/** Runs the game while the calling component is mounted. Use it only once. Time away, from a closed page or a paused tab, goes into the time bank instead of running. */
export const useGameClock = () => {
  useEffect(() => {
    const away = (Date.now() - usePlayerStore.getState().lastSeen) / 1000;
    if (away > AWAY_SECONDS) bankTime(away);
    let last = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      const seconds = (now - last) / 1000;
      last = now;
      if (seconds > AWAY_SECONDS) bankTime(seconds);
      else tick(seconds);
    }, 50);
    return () => clearInterval(interval);
  }, []);
};
