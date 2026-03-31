import api from "./api.js";

export const borrowBook = async (bookId) => {
  const response = await api.post(`/borrow/${bookId}`);
  return response.data;
};

export const returnBook = async (transactionId) => {
  const response = await api.post(`/borrow/return/${transactionId}`);
  return response.data;
};

export const getMyBorrows = async () => {
  const response = await api.get("/borrow/me");
  return response.data;
};


