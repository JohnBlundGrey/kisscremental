const createFormat = (roundingMode: "floor" | "ceil") => {
  const createNotation = (notation: "compact" | "scientific") =>
    new Intl.NumberFormat("en", {
      notation,
      minimumSignificantDigits: 3,
      maximumSignificantDigits: 3,
      roundingMode,
    });
  const compact = createNotation("compact");
  const scientific = createNotation("scientific");
  return (value: number) => {
    const rounded = Math[roundingMode](value);
    if (rounded < 1000) return rounded;
    return rounded < 1e15 ? compact.format(rounded) : scientific.format(rounded).toLowerCase();
  };
};

/** Formats a number for display, rounded down. Use it for currencies and amounts. */
export const format = createFormat("floor");

/** Formats a number for display, rounded up. Use it for prices and goals. */
export const formatPrice = createFormat("ceil");

const decimal = new Intl.NumberFormat("en", { maximumSignificantDigits: 3, roundingMode: "floor" });
const tiny = new Intl.NumberFormat("en", {
  notation: "scientific",
  maximumSignificantDigits: 3,
  roundingMode: "floor",
});

/** Formats a rate for display, keeping decimals so tiny rates don't show as 0. */
export const formatRate = (value: number) => {
  if (value >= 1000) return format(value);
  return value > 0 && value < 0.01 ? tiny.format(value).toLowerCase() : decimal.format(value);
};
