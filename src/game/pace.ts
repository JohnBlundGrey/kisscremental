/** Index of the producer that must be bought to change pace. */
export const PACE_PRODUCER = 4;

/** Bought count needed for the next change of pace: 5, then 10 more each time. */
export const getPaceGoal = (paceChanges: number) => 5 + 10 * paceChanges;

/** Output multiplier for every producer from the meeting's changes of pace. */
export const getPace = (paceChanges: number) => 2 ** paceChanges;
