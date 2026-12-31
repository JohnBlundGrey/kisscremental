import { startHappyHour } from "../game/actions";
import { getHappyHourSeconds } from "../game/bartending";
import { usePlayerStore } from "../store/playerStore";

/** Bartending, the happy hour button with how long it would last, and while it's on the seconds left, placed on the bar background. */
export const HappyHour = () => {
  const { bartending, energy, lifting, happyHourLeft, happyHourRecord } = usePlayerStore();

  return (
    <div className="absolute top-[76%] left-[2%] flex -translate-y-1/2 items-center @max-5xl:top-auto @max-5xl:bottom-[2%] @max-5xl:translate-y-0 gap-3 rounded bg-black/60 px-3 py-1 text-sm text-white">
      <p>Bartending {bartending}</p>
      {happyHourLeft > 0 ? (
        <p>Happy hour: {Math.ceil(happyHourLeft)}s</p>
      ) : (
        <button
          className="rounded border border-(--accent-border) px-2 py-1 enabled:cursor-pointer disabled:opacity-40"
          disabled={lifting || energy < 1}
          onClick={startHappyHour}
        >
          Happy hour ({Math.floor(getHappyHourSeconds(energy, bartending))}s)
        </button>
      )}
      <p>Record: combo {happyHourRecord}</p>
    </div>
  );
};
