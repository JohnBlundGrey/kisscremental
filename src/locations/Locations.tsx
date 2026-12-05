import { takeJob } from "../game/actions";
import { getTip, JOB_CHARM } from "../game/locations";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";
import { format } from "../world/format";

/** Locations sub-tab of You. Shows money and the bar, where the player can take a job. */
export const Locations = () => {
  const { hasJob, money, stats } = usePlayerStore();

  return (
    <div className="flex flex-col items-start gap-4">
      <p>Money: {format(money)}</p>
      <h2 className="text-(--text-h)">Bar</h2>
      {hasJob ? (
        <p>
          Working at the bar: +{getTip(stats.Charm).toFixed(1)} money per beer,
          charm levels cost 1 less
        </p>
      ) : (
        <button
          className={buttonClass}
          disabled={stats.Charm < JOB_CHARM}
          onClick={takeJob}
        >
          Ask for a job ({JOB_CHARM} charm)
        </button>
      )}
    </div>
  );
};
