import api from "./api";

export const getMatches = async () => {
  const response = await api.get("/matches");
  return response.data.matches;
};

export const getBalls = async (matchId, since = 0) => {
  const response = await api.get(
    `/matches/${matchId}/balls`,
    {
      params: { since },
    }
  );

  return response.data.balls;
};

export const getLeaderboard = async (matchId) => {
  const response = await api.get(
    `/matches/${matchId}/leaderboard`
  );

  return response.data;
};

export const simulateBall = async (matchId) => {
  const response = await api.post(
    `/matches/${matchId}/simulate`
  );

  return response.data;
};