import api from "./api.js";

export const getAllBorrows = async () => {
  const response = await api.get("/admin/borrowed");
  return response.data;
};

export const getOverdue = async () => {
  const response = await api.get("/admin/overdue");
  return response.data;
};

export const getDashboardMetrics = async () => {
  const response = await api.get("/admin/dashboard-metrics");
  return response.data;
};


