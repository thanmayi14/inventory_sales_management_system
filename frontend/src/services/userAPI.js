import api from "./api";

// Get all users (Admin only)
export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// Create a user (Admin only)
export const createUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};

// Update a user (Admin only)
export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

// Update user status (Admin only)
export const updateUserStatus = async (id, statusData) => {
  const response = await api.patch(`/users/${id}/status`, statusData);
  return response.data;
};