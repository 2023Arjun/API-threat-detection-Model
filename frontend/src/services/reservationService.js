import api from "./api.js";

export const createReservation = async (bookId) => {
  const response = await api.post(`/reservations/${bookId}`);
  return response.data;
};

export const getMyReservations = async () => {
  const response = await api.get("/reservations/me");
  return response.data;
};

export const cancelReservation = async (id) => {
  const response = await api.delete(`/reservations/${id}`);
  return response.data;
};


