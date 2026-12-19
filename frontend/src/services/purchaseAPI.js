import api from "./api";

// Get all purchases
export const getPurchases = async () => {
  const response = await api.get("/purchases");
  return response.data;
};

// Get one purchase by ID
export const getPurchaseById = async (id) => {
  const response = await api.get(`/purchases/${id}`);
  return response.data;
};

// Create a purchase
export const createPurchase = async (purchaseData) => {
  const response = await api.post("/purchases", purchaseData);
  return response.data;
};