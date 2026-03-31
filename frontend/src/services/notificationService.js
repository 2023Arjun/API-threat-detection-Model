import api from "./api.js";

export const getMyNotifications = async () => {
  const response = await api.get("/notifications/me");
  return response.data;
};

export const markAsRead = async (id) => {
  const response = await api.post(`/notifications/${id}/read`);
  return response.data;
};


