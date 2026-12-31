import { useState } from "react";
import { serve } from "../game/actions";
import { hasAchievement } from "../game/achievements";
import { ALCOHOL, GARNISHES, getAvailable, getRecipes, MIXERS } from "../game/drinks";
import { getServeSeconds } from "../game/locations";
import { usePlayerStore } from "../store/playerStore";

/** The customer's order with the happy hour combo under it, what's been added so far, beer on the counter, and a row under the counter with alcohol, mixers, garnishes and the recipes, placed on the bar background. Serves once enough ingredients are added. */
export const Mixing = () => {
  const { achievements, customer, serveTimeLeft, happyHourLeft, happyHourCombo } = usePlayerStore();
  const [mixed, setMixed] = useState<string[]>([]);
  const [mixedFor, setMixedFor] = useState(customer);
  if (mixedFor !== customer) {
    setMixedFor(customer);
    setMixed([]);
  }
  const advanced = hasAchievement(achievements, "Signature Cocktail");
  const serveSeconds = getServeSeconds(happyHourLeft > 0);

  const add = (ingredient: string) => {
    const next = [...mixed, ingredient];
    if (next.length < customer.order.ingredients.length) {
      setMixed(next);
      return;
    }
    serve(next);
    setMixed([]);
  };

  const ingredientButton = (ingredient: string) => (
    <button
      key={ingredient}
      className="rounded border border-(--accent-border) bg-black/70 px-2 py-1 text-sm text-white enabled:cursor-pointer disabled:opacity-40"
      disabled={serveTimeLeft > 0}
      onClick={() => add(ingredient)}
    >
      {ingredient}
    </button>
  );

  return (
    <>
      <div className="absolute top-[73%] left-1/2 -translate-1/2 rounded bg-black/60 px-3 py-1 text-center text-white">
        <p>{customer.order.name}, please.</p>
        {happyHourLeft > 0 && <p className="text-sm">Combo {happyHourCombo}</p>}
      </div>
      {mixed.length > 0 && (
        <p className="absolute top-[79%] left-1/2 -translate-1/2 rounded bg-black/60 px-3 py-1 text-sm text-white">
          {mixed.join(" + ")}
        </p>
      )}
      {serveTimeLeft > 0 && (
        <progress
          className="absolute top-[79%] left-1/2 w-[20%] -translate-1/2 accent-(--accent)"
          max={serveSeconds}
          value={serveSeconds - serveTimeLeft}
        />
      )}
      <div className="absolute top-[76%] left-[85%] -translate-1/2 @max-5xl:top-full @max-5xl:left-[2%] @max-5xl:z-10 @max-5xl:mt-2 @max-5xl:translate-none">
        {ingredientButton("Beer")}
      </div>
      <div className="absolute top-[83%] right-[2%] left-[2%] flex items-start gap-4 @max-5xl:inset-x-0 @max-5xl:top-full @max-5xl:flex-wrap @max-5xl:bg-black @max-5xl:px-[2%] @max-5xl:pt-12 @max-5xl:pb-2">
        <div className="grid grid-flow-col grid-rows-3 gap-1">
          {getAvailable(ALCOHOL, advanced).map(ingredientButton)}
        </div>
        <div className="grid grid-flow-col grid-rows-3 gap-1">
          {getAvailable(MIXERS, advanced).map(ingredientButton)}
        </div>
        <div className="grid grid-cols-[auto_auto] gap-1">
          {getAvailable(GARNISHES, advanced).map(ingredientButton)}
        </div>
        <ul className="max-h-28 min-w-0 flex-1 overflow-y-auto @max-5xl:basis-full rounded bg-black/60 px-3 py-2 text-sm text-white">
          {getRecipes(advanced)
            .slice(1)
            .map(({ name, ingredients }) => (
              <li key={name}>
                <span className="font-bold text-(--accent)">{name}</span>: {ingredients.join(", ")}
              </li>
            ))}
        </ul>
      </div>
    </>
  );
};
