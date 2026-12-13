import { hasAchievement } from "../game/achievements";
import { approachGirl } from "../game/actions";
import { RECORD_REPS } from "../game/training";
import { usePlayerStore } from "../store/playerStore";
import { getGirlImage } from "./images";
import { Training } from "./Training";

/** Placeholder gym view until it has a background: the player score, the girls at the gym as round image buttons, training and records in the top right. Clicking a girl approaches her. */
export const Gym = () => {
  const { achievements, gymGirls, playerScore, records } = usePlayerStore();

  return (
    <div className="flex flex-col items-center gap-6 p-6 pt-16">
      <div className="absolute top-6 right-6 rounded border border-(--border) p-3">
        <p className="text-(--text-h)">Records</p>
        {RECORD_REPS.map((reps, index) => (
          <p key={reps}>
            {reps}RM: {records[index]} kg
          </p>
        ))}
      </div>
      <label className="w-1/3">
        Player score: {Math.round(playerScore)}
        <progress className="block w-full accent-(--accent)" max={100} value={playerScore} />
      </label>
      <div className="flex gap-6">
        {gymGirls.map(({ girl, seat }, index) => (
          <button
            key={seat}
            className="size-24 cursor-pointer overflow-hidden rounded-full border border-(--border)"
            title={
              hasAchievement(achievements, "Reading the Room")
                ? `Interested in ${girl.interests.join(", ")}`
                : undefined
            }
            onClick={() => approachGirl("Gym", index)}
          >
            <img className="size-full object-cover object-top" src={getGirlImage(girl, 0)} alt="" />
          </button>
        ))}
      </div>
      <Training />
    </div>
  );
};
