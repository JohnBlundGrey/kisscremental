import { isEqual, random, sortBy } from "lodash-es";

/** Everything a customer can order, beer first. `value` multiplies the tip. `advanced` drinks need Signature Cocktail. */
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
  {
    name: "Mojito",
    ingredients: ["Rum", "Mint", "Lime", "Sugar syrup"],
    value: 3,
    advanced: true,
  },
  {
    name: "Whisky sour",
    ingredients: ["Whisky", "Lemon", "Sugar syrup", "Egg white"],
    value: 3,
    advanced: true,
  },
  {
    name: "Cosmopolitan",
    ingredients: ["Vodka", "Triple sec", "Cranberry juice", "Lime"],
    value: 3,
    advanced: true,
  },
  {
    name: "Tom Collins",
    ingredients: ["Gin", "Lemon", "Sugar syrup", "Soda"],
    value: 3,
    advanced: true,
  },
  {
    name: "Manhattan",
    ingredients: ["Whisky", "Vermouth", "Bitters", "Cherry"],
    value: 3,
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

/** Picks a random order: beer 60% of the time, otherwise one of the available drinks. */
export const pickOrder = (advanced: boolean) => {
  const recipes = getRecipes(advanced);
  return recipes[Math.random() < 0.6 ? 0 : random(1, recipes.length - 1)];
};

/** Whether the ingredients make the recipe, in any order. */
export const isRightMix = (recipe: Recipe, ingredients: string[]) =>
  isEqual(sortBy(recipe.ingredients), sortBy(ingredients));
