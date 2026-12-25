import Match from "../models/Match.js";

const initializeDemo = async () => {
  const match = await Match.findOneAndUpdate(
    { matchId: "demo" },
    {
      $setOnInsert: {
        matchId: "demo",
        title: "India vs Australia",
        teamA: "India",
        teamB: "Australia",
        battingTeam: "India",
        bowlingTeam: "Australia",
        status: "live",
        maxOvers: 20,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    }
  );

  console.log("Demo match initialized");

  return match;
};

export default initializeDemo;