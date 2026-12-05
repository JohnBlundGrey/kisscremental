import { useEffect } from "react";
import { tick } from "./actions";

/** Runs the game while the calling component is mounted. Use it only once. */
export const useGameClock = () => {
  useEffect(() => {
    let last = performance.now();
    const interval = setInterval(() => {
      const now = performance.now();
      tick((now - last) / 1000);
      last = now;
    }, 50);
    return () => clearInterval(interval);
  }, []);
};
