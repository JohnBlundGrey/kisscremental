import type { Girl } from "./girls";

/** Alex, your childhood friend. Added to your contacts after your first meeting. */
export const ALEX = {
  name: "Alex",
  age: 18,
  hairColor: "Brown",
  archetype: "Normal",
  interests: [],
  dislikes: [],
  impressions: { Fitness: 0, Charm: 0, Creativity: 0, Intelligence: 0 },
  images: {},
  pickedImage: "profile",
  tailored: "alex",
} satisfies Girl;
