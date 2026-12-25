const outcomes = [
  { event: "dot", runs: 0, weight: 28 },
  { event: "single", runs: 1, weight: 30 },
  { event: "double", runs: 2, weight: 12 },
  { event: "triple", runs: 3, weight: 2 },
  { event: "four", runs: 4, weight: 13 },
  { event: "six", runs: 6, weight: 6 },
  { event: "wicket", runs: 0, weight: 5 },
  { event: "wide", runs: 0, weight: 3 },
  { event: "no-ball", runs: 0, weight: 1 },
];

const generateDelivery = () => {
  let random = Math.random() * 100;

  for (const outcome of outcomes) {
    random -= outcome.weight;

    if (random < 0) {
      const isExtra =
        outcome.event === "wide" ||
        outcome.event === "no-ball";

      return {
        event: outcome.event,
        runs: outcome.runs,
        extraRuns: isExtra ? 1 : 0,
        extraType: isExtra ? outcome.event : "none",
        isLegal: !isExtra,
        isWicket: outcome.event === "wicket",
      };
    }
  }

  throw new Error("Unable to generate delivery");
};

export default generateDelivery;