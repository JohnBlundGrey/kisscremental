/** Real seconds between runs that count as time away and go into the time bank. */
export const AWAY_SECONDS = 10;
/** Most seconds the time bank holds. */
export const BANK_CAP = 7200;
/** Banked seconds per second away. */
export const BANK_RATE = 0.5;
/** Speeds the player can pick. */
export const SPEEDS = [1, 2, 5];

/** Extra seconds of waiting a tick of real seconds gets at a speed, at most what's in the time bank. */
export const getBankedSeconds = (seconds: number, speed: number, timeBank: number) =>
  Math.min(timeBank, (speed - 1) * seconds);
