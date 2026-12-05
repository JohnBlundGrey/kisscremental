import { isEqual } from "lodash-es";
import { approachGirl } from "../game/actions";
import barImage from "../images/bar.jpeg";
import customerImage from "../images/customer.jpeg";
import moneyImage from "../images/money.png";
import { usePlayerStore } from "../store/playerStore";
import { format } from "./format";
import { getGirlImage } from "./images";
import { Mixing } from "./Mixing";

/** Where each girl sits on the background, in percent. */
const SEATS = [
  { left: 16, top: 50 },
  { left: 30, top: 42 },
  { left: 76, top: 52 },
];

/** The player score and the girls at the bar as round image buttons on the full-width bar background. Clicking one approaches her. With the job, also shows money, the customer at the counter and the mixing area. A girl who orders leaves her seat while at the counter. */
export const Bar = () => {
  const { barGirls, customer, hasJob, money, playerScore } = usePlayerStore();

  return (
    <div className="relative w-full">
      <img className="w-full" src={barImage} alt="" />
      <label className="absolute top-4 left-1/2 w-[30%] -translate-x-1/2 rounded bg-black/60 px-3 py-1 text-white">
        Player score: {Math.round(playerScore)}
        <progress
          className="block w-full accent-(--accent)"
          max={100}
          value={playerScore}
        />
      </label>
      {barGirls.map(({ girl, seat }, index) => (
        <button
          key={seat}
          className={`absolute aspect-square w-[10%] -translate-1/2 cursor-pointer overflow-hidden rounded-full border border-(--border) ${hasJob && isEqual(girl, customer.girl) ? "hidden" : ""}`}
          style={{
            left: `${SEATS[seat].left}%`,
            top: `${SEATS[seat].top}%`,
          }}
          onClick={() => approachGirl(index)}
        >
          <img
            className="size-full object-cover object-top"
            src={getGirlImage(girl, 0)}
            alt=""
          />
        </button>
      ))}
      {hasJob && (
        <>
          <img
            className="absolute top-[62%] left-1/2 aspect-square w-[12%] -translate-1/2 rounded-full border border-(--border) object-cover object-top"
            src={customer.girl ? getGirlImage(customer.girl, 0) : customerImage}
            alt=""
          />
          <img
            className="absolute top-[76%] left-[10%] aspect-square w-[5%] -translate-1/2 rounded-full border border-(--border)"
            src={moneyImage}
            alt="Money"
          />
          <p className="absolute top-[76%] left-[13%] -translate-y-1/2 rounded bg-black/60 px-3 py-1 text-white">
            {format(money)}
          </p>
          <Mixing />
        </>
      )}
    </div>
  );
};
