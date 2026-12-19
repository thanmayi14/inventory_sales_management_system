import api from "./api";

// Get sales summary
export const getSalesSummary = async (params = {}) => {
  const response = await api.get("/reports/sales-summary", { params });
  return response.data;
};

// Get top-selling products
export const getTopSellingProducts = async () => {
  const response = await api.get("/reports/top-selling-products");
  return response.data;
};

// Get products with low stock
export const getLowStockProducts = async () => {
  const response = await api.get("/reports/low-stock");
  return response.data;
};