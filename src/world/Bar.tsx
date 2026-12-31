import { approachGirl } from "../game/actions";
import { getGirl } from "../game/girls";
import { getPlaceTitle } from "../game/locations";
import barImage from "../images/bar/bar.jpeg";
import customerImage from "../images/bar/customer.jpeg";
import { usePlayerStore } from "../store/playerStore";
import { Tooltip } from "../Tooltip";
import { HappyHour } from "./HappyHour";
import { getPlaceImage } from "./images";
import { Mixing } from "./Mixing";

/** Where each girl sits on the background, in percent. */
const SEATS = [
  { left: 16, top: 50 },
  { left: 30, top: 42 },
  { left: 76, top: 52 },
];

/** The player score and the girls at the bar as round image buttons on the full-width bar background. Clicking one approaches her. With the job, also shows the customer at the counter, the mixing area and happy hour. A girl who orders leaves her seat while at the counter. */
export const Bar = () => {
  const {
    achievements,
    placeGirls: { Bar: barGirls },
    customer,
    hasJob,
    playerScores: { Bar: playerScore },
    savedGirls,
  } = usePlayerStore();
  const customerGirl = barGirls.find(({ seat }) => seat === customer.seat);

  return (
    <div className="@container relative w-full">
      <img className="w-full" src={barImage} alt="" />
      <label className="absolute top-4 left-1/2 w-[30%] -translate-x-1/2 rounded bg-black/60 px-3 py-1 text-white">
        Player score: {Math.round(playerScore)}
        <progress className="block w-full accent-(--accent)" max={100} value={playerScore} />
      </label>
      {barGirls.map((barGirl, index) => (
        <Tooltip key={barGirl.seat} content={getPlaceTitle(barGirl, savedGirls, achievements)}>
          <button
            className={`absolute aspect-square w-[10%] -translate-1/2 cursor-pointer overflow-hidden rounded-full border border-(--border) ${hasJob && barGirl === customerGirl ? "hidden" : ""}`}
            style={{
              left: `${SEATS[barGirl.seat].left}%`,
              top: `${SEATS[barGirl.seat].top}%`,
            }}
            onClick={() => approachGirl("Bar", index)}
          >
            <img
              className="size-full object-cover object-top"
              src={getPlaceImage(getGirl(barGirl, savedGirls), "Bar")}
              alt=""
            />
          </button>
        </Tooltip>
      ))}
      {hasJob && (
        <>
          <img
            className="absolute top-[62%] left-1/2 aspect-square w-[12%] -translate-1/2 rounded-full border border-(--border) object-cover object-top"
            src={
              customerGirl ? getPlaceImage(getGirl(customerGirl, savedGirls), "Bar") : customerImage
            }
            alt=""
          />
          <Mixing />
          <HappyHour />
        </>
      )}
    </div>
  );
};
