import api from "./api";

export const askMatch = async (matchId, question) => {
  const response = await api.post(
    `/matches/${matchId}/ask`,
    { question },
    {
      timeout: 45000,
    }
  );

  return response.data;
};