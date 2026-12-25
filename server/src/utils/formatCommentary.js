export const formatCommentary = (ball) => {
  const {
    batsman,
    bowler,
    battingTeam,
    event,
  } = ball;

  const templates = {
    dot: [
      `${bowler} bowls a dot ball to ${batsman}.`,
      `No runs for ${batsman} off ${bowler}.`,
    ],

    single: [
      `${batsman} takes a single off ${bowler}.`,
      `${batsman} adds one run to ${battingTeam}'s total.`,
    ],

    double: [
      `${batsman} scores two runs off ${bowler}.`,
      `Two more runs for ${battingTeam} through ${batsman}.`,
    ],

    triple: [
      `${batsman} collects three runs off ${bowler}.`,
      `Three runs added by ${batsman}.`,
    ],

    four: [
      `FOUR! ${batsman} scores a boundary off ${bowler}.`,
      `${batsman} adds four runs to the total.`,
    ],

    six: [
      `SIX! ${batsman} scores six runs off ${bowler}.`,
      `Six runs for ${batsman} and ${battingTeam}.`,
    ],

    wicket: [
      `WICKET! ${bowler} dismisses ${batsman}.`,
      `${battingTeam} loses the wicket of ${batsman}.`,
    ],

    wide: [
      `Wide ball from ${bowler}. One extra run.`,
      `${battingTeam} receives an extra run from a wide.`,
    ],

    "no-ball": [
      `No-ball from ${bowler}. One extra run.`,
      `${battingTeam} receives an extra run from a no-ball.`,
    ],
  };

  const options = templates[event];

  if (!options) {
    return `${bowler} to ${batsman}.`;
  }

  return options[
    Math.abs(ball.seq ?? 0) % options.length
  ];
};