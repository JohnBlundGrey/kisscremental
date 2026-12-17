import { range } from "lodash-es";
import type { Girl } from "../game/girls";

const IMAGES = import.meta.glob<string>("../images/*/*/*.jpeg", {
  eager: true,
  import: "default",
});

/** Pace changes needed to reach each meeting image. */
const STAGE_PACE_CHANGES = [0, 1, 3];

const getFolder = ({ archetype = "Normal", hairColor }: Girl) =>
  `../images/${archetype.toLowerCase()}/${hairColor.toLowerCase()}`;

/** Image of a girl after the given number of pace changes. Falls back to earlier stages if an image is missing. */
export const getGirlImage = (girl: Girl, paceChanges: number) => {
  const stage = STAGE_PACE_CHANGES.findLastIndex((needed) => paceChanges >= needed);
  return range(stage, -1)
    .map((s) => IMAGES[`${getFolder(girl)}/meeting${s}.jpeg`])
    .find(Boolean);
};

/** Her gym image, or her first meeting image if she has none. */
export const getGymImage = (girl: Girl) =>
  IMAGES[`${getFolder(girl)}/gym0.jpeg`] ?? getGirlImage(girl, 0);
