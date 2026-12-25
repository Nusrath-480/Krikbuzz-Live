import api from "./api";

export const submitPrediction = async (
  matchId,
  prediction
) => {
  const response = await api.post(
    `/matches/${matchId}/predictions`,
    prediction
  );

  return response.data;
};