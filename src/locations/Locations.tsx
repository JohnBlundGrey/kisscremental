import { buyAdvertising, takeJob } from "../game/actions";
import {
  ADVERTISING_CHARM,
  getAdvertisingPrice,
  getArrivalSeconds,
  getTip,
  JOB_CHARM,
} from "../game/locations";
import { usePlayerStore } from "../store/playerStore";
import { buttonClass } from "../styles";

/** Locations sub-tab of You. Shows the bar, where the player can take a job. */
export const Locations = () => {
  const { advertising, hasJob, money, stats } = usePlayerStore();

  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="text-(--text-h)">Bar</h2>
      {hasJob ? (
        <>
          <p>
            Working at the bar: +{getTip(stats.Charm).toFixed(1)} money per
            beer, charm levels cost 1 less
          </p>
          <button
            className={buttonClass}
            disabled={
              stats.Charm < ADVERTISING_CHARM ||
              money < getAdvertisingPrice(advertising)
            }
            onClick={buyAdvertising}
          >
            Advertising {advertising}: girls arrive every{" "}
            {Math.round(getArrivalSeconds("Bar", advertising))}s (
            {stats.Charm < ADVERTISING_CHARM
              ? `${ADVERTISING_CHARM} charm`
              : `$${getAdvertisingPrice(advertising)}`}
            )
          </button>
        </>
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
