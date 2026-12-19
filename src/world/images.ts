import { range } from "lodash-es";
import type { Girl, Place } from "../game/girls";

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

/** Her profile image, or her last meeting image if she has none. */
export const getProfileImage = (girl: Girl) =>
  IMAGES[`${getFolder(girl)}/profile.jpeg`] ?? IMAGES[`${getFolder(girl)}/meeting2.jpeg`];

/** Her gym image, or her first meeting image if she has none. */
const getGymImage = (girl: Girl) =>
  IMAGES[`${getFolder(girl)}/gym0.jpeg`] ?? getGirlImage(girl, 0);

/** Her image at a place: her profile image if you've unlocked it, otherwise her gym image at the gym or her first meeting image. Old saves have girls without images. */
export const getPlaceImage = (girl: Girl, place: Place) =>
  girl.images?.includes("profile")
    ? getProfileImage(girl)
    : place === "Gym"
      ? getGymImage(girl)
      : getGirlImage(girl, 0);
