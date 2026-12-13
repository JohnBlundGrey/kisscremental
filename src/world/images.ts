import { range } from "lodash-es";
import type { Girl } from "../game/girls";

const IMAGES = import.meta.glob<string>("../images/*/*/*.jpeg", {
  eager: true,
  import: "default",
});

/** Pace changes needed to reach each meeting image. */
const STAGE_PACE_CHANGES = [0, 1, 3];

/** Image of a girl after the given number of pace changes. Falls back to earlier stages if an image is missing. */
export const getGirlImage = ({ archetype = "Normal", hairColor }: Girl, paceChanges: number) => {
  const stage = STAGE_PACE_CHANGES.findLastIndex(
    (needed) => paceChanges >= needed,
  );
  const folder = `../images/${archetype.toLowerCase()}/${hairColor.toLowerCase()}`;
  return range(stage, -1)
    .map((s) => IMAGES[`${folder}/meeting${s}.jpeg`])
    .find(Boolean);
};
