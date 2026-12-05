import { isEqual, random, sortBy } from "lodash-es";

/** Temporary switch for the harder four-ingredient drinks and their ingredients. */
const SHOW_FOUR_INGREDIENTS = false;

/** Everything a customer can order, beer first. `value` multiplies the tip. */
export const RECIPES = [
  { name: "Beer", ingredients: ["Beer"], value: 1 },
  {
    name: "Margarita",
    ingredients: ["Tequila", "Triple sec", "Lime"],
    value: 2,
  },
  {
    name: "White Russian",
    ingredients: ["Vodka", "Coffee liqueur", "Cream"],
    value: 2,
  },
  { name: "Martini", ingredients: ["Gin", "Vermouth", "Olive"], value: 2 },
  {
    name: "Tequila sunrise",
    ingredients: ["Tequila", "Orange juice", "Grenadine"],
    value: 2,
  },
  {
    name: "Piña colada",
    ingredients: ["Rum", "Cream", "Pineapple juice"],
    value: 2,
  },
  ...(SHOW_FOUR_INGREDIENTS
    ? [
        {
          name: "Mojito",
          ingredients: ["Rum", "Mint", "Lime", "Sugar syrup"],
          value: 3,
        },
        {
          name: "Whisky sour",
          ingredients: ["Whisky", "Lemon", "Sugar syrup", "Egg white"],
          value: 3,
        },
        {
          name: "Cosmopolitan",
          ingredients: ["Vodka", "Triple sec", "Cranberry juice", "Lime"],
          value: 3,
        },
        {
          name: "Tom Collins",
          ingredients: ["Gin", "Lemon", "Sugar syrup", "Soda"],
          value: 3,
        },
        {
          name: "Manhattan",
          ingredients: ["Whisky", "Vermouth", "Bitters", "Cherry"],
          value: 3,
        },
      ]
    : []),
];

/** Something a customer can order. */
export type Recipe = (typeof RECIPES)[number];

/** Alcoholic ingredients behind the counter. */
export const ALCOHOL = [
  "Vodka",
  "Gin",
  "Rum",
  "Tequila",
  "Triple sec",
  "Coffee liqueur",
  "Vermouth",
  ...(SHOW_FOUR_INGREDIENTS ? ["Whisky", "Bitters"] : []),
];

/** Non-alcoholic liquids behind the counter. */
export const MIXERS = [
  "Grenadine",
  "Cream",
  "Orange juice",
  "Pineapple juice",
  ...(SHOW_FOUR_INGREDIENTS
    ? ["Cranberry juice", "Soda", "Sugar syrup", "Egg white"]
    : []),
];

/** Fruit and garnishes behind the counter. */
export const GARNISHES = [
  "Lime",
  "Olive",
  ...(SHOW_FOUR_INGREDIENTS ? ["Mint", "Lemon", "Cherry"] : []),
];

/** Picks a random order: beer 80% of the time, otherwise one of the drinks. */
export const pickOrder = () =>
  RECIPES[Math.random() < 0.8 ? 0 : random(1, RECIPES.length - 1)];

/** Whether the ingredients make the recipe, in any order. */
export const isRightMix = (recipe: Recipe, ingredients: string[]) =>
  isEqual(sortBy(recipe.ingredients), sortBy(ingredients));
