import { isEqual, sample, sortBy } from "lodash-es";

/** Everything a customer can order, beer first. `value` multiplies the tip. `rolls` is how many times serving it to a bar girl rerolls her charm impression. `points` are the base of its happy hour bartending exp, and its ingredients add to the combo. `advanced` drinks need Signature Cocktail. */
export const RECIPES = [
  { name: "Beer", ingredients: ["Beer"], value: 1, rolls: 1, points: 1 },
  {
    name: "Margarita",
    ingredients: ["Tequila", "Triple sec", "Lime"],
    value: 2,
    rolls: 2,
    points: 2,
  },
  {
    name: "White Russian",
    ingredients: ["Vodka", "Coffee liqueur", "Cream"],
    value: 2,
    rolls: 2,
    points: 2,
  },
  { name: "Martini", ingredients: ["Gin", "Vermouth", "Olive"], value: 2, rolls: 2, points: 2 },
  {
    name: "Tequila sunrise",
    ingredients: ["Tequila", "Orange juice", "Grenadine"],
    value: 2,
    rolls: 2,
    points: 2,
  },
  {
    name: "Piña colada",
    ingredients: ["Rum", "Cream", "Pineapple juice"],
    value: 2,
    rolls: 2,
    points: 2,
  },
  {
    name: "Mojito",
    ingredients: ["Rum", "Mint", "Lime", "Sugar syrup"],
    value: 3,
    rolls: 3,
    points: 4,
    advanced: true,
  },
  {
    name: "Whisky sour",
    ingredients: ["Whisky", "Lemon", "Sugar syrup", "Egg white"],
    value: 3,
    rolls: 3,
    points: 4,
    advanced: true,
  },
  {
    name: "Cosmopolitan",
    ingredients: ["Vodka", "Triple sec", "Cranberry juice", "Lime"],
    value: 3,
    rolls: 3,
    points: 4,
    advanced: true,
  },
  {
    name: "Tom Collins",
    ingredients: ["Gin", "Lemon", "Sugar syrup", "Soda"],
    value: 3,
    rolls: 3,
    points: 4,
    advanced: true,
  },
  {
    name: "Manhattan",
    ingredients: ["Whisky", "Vermouth", "Bitters", "Cherry"],
    value: 3,
    rolls: 3,
    points: 4,
    advanced: true,
  },
];

/** Something a customer can order. */
export type Recipe = (typeof RECIPES)[number];

/** Recipes customers can order. Advanced drinks only with `advanced`. */
export const getRecipes = (advanced: boolean) =>
  RECIPES.filter((recipe) => advanced || !recipe.advanced);

/** The ingredients from a list that the available recipes use. */
export const getAvailable = (ingredients: string[], advanced: boolean) =>
  ingredients.filter((ingredient) =>
    getRecipes(advanced).some((recipe) => recipe.ingredients.includes(ingredient)),
  );

/** Alcoholic ingredients behind the counter. */
export const ALCOHOL = [
  "Vodka",
  "Gin",
  "Rum",
  "Tequila",
  "Triple sec",
  "Coffee liqueur",
  "Vermouth",
  "Whisky",
  "Bitters",
];

/** Non-alcoholic liquids behind the counter. */
export const MIXERS = [
  "Grenadine",
  "Cream",
  "Orange juice",
  "Pineapple juice",
  "Cranberry juice",
  "Soda",
  "Sugar syrup",
  "Egg white",
];

/** Fruit and garnishes behind the counter. */
export const GARNISHES = ["Lime", "Olive", "Mint", "Lemon", "Cherry"];

/** Share of orders for simple drinks, and for advanced drinks with Signature Cocktail. The rest is beer. */
const SIMPLE_SHARE = 0.4;
const ADVANCED_SHARE = 0.2;

/** Picks a random order: a simple drink, an advanced drink with `advanced`, or beer. */
export const pickOrder = (advanced: boolean) => {
  const roll = Math.random();
  if (roll < SIMPLE_SHARE) return sample(RECIPES.slice(1).filter((recipe) => !recipe.advanced))!;
  if (advanced && roll < SIMPLE_SHARE + ADVANCED_SHARE)
    return sample(RECIPES.filter((recipe) => recipe.advanced))!;
  return RECIPES[0];
};

/** Whether the ingredients make the recipe, in any order. */
export const isRightMix = (recipe: Recipe, ingredients: string[]) =>
  isEqual(sortBy(recipe.ingredients), sortBy(ingredients));
