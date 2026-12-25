import api from "./api";

export const getChatMessages = async (matchId) => {
  const response = await api.get(
    `/matches/${matchId}/chat`
  );

  return response.data.messages;
};

export const sendChatMessage = async (matchId, text) => {
  const response = await api.post(
    `/matches/${matchId}/chat`,
    { text },
    {
      timeout: 45000,
    }
  );

  return response.data;
};