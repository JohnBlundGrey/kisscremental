import { range } from "lodash-es";
import type { Girl, Place } from "../game/girls";

const IMAGES = import.meta.glob<string>(["../images/*/*/*.jpeg", "../images/*/*.jpeg"], {
  eager: true,
  import: "default",
});

/** Pace changes needed to reach each meeting image. */
const STAGE_PACE_CHANGES = [0, 1, 3];

const getFolders = ({ archetype, hairColor, tailored }: Girl) => [
  ...(tailored ? [`../images/${tailored}`] : []),
  ...[archetype.toLowerCase(), "normal"].map(
    (folder) => `../images/${folder}/${hairColor.toLowerCase()}`,
  ),
];

/** First image found for the names, like "meeting2", in her tailored folder, her archetype's folder, then the normal girl's. Each index counts down to 0; no index means 0. */
const findImage = (girl: Girl, names: string[]) =>
  getFolders(girl)
    .flatMap((folder) =>
      names.flatMap((name) => {
        const [, base, index] = name.match(/^(.*?)(\d*)$/)!;
        return range(Number(index), -1).map((i) => IMAGES[`${folder}/${base}${i}.jpeg`]);
      }),
    )
    .find(Boolean);

/** Image of a girl after the given number of pace changes, or after her last action if it has one. */
export const getGirlImage = (girl: Girl, paceChanges: number, lastAction?: string) =>
  findImage(
    girl,
    (lastAction && ACTION_IMAGES[lastAction]) || [
      `meeting${STAGE_PACE_CHANGES.findLastIndex((needed) => paceChanges >= needed)}`,
    ],
  );

/** Files to look for in each situation, in order. */
const IMAGE_KEYS = {
  profile: ["profile", "meeting2"],
  gym: ["gym", "meeting"],
  hug: ["hug"],
  selfie: ["selfie"],
} satisfies Record<string, string[]>;

/** Files to show after each tension action that has an image. */
const ACTION_IMAGES: Partial<Record<string, string[]>> = {
  Hug: IMAGE_KEYS.hug,
  "Ask for her number": IMAGE_KEYS.profile,
};

/** Her image for a phone message's image key. */
export const getMessageImage = (girl: Girl, image: string) => findImage(girl, [image]);

/** The unlocked image she shows in your contacts. */
export const getPickedImage = (girl: Girl) => findImage(girl, IMAGE_KEYS[girl.pickedImage]);

/** Her gym image. */
const getGymImage = (girl: Girl) => findImage(girl, IMAGE_KEYS.gym);

/** Her image at a place: her gym image at the gym, otherwise her first meeting image. */
export const getPlaceImage = (girl: Girl, place: Place) =>
  place === "Gym" ? getGymImage(girl) : getGirlImage(girl, 0);
