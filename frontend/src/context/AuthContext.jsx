import { createContext, useEffect, useState } from "react";
import { getCurrentUser, loginUser } from "../services/authAPI";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the user's session when the app starts
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        const currentUser = response.user ?? response;

        setUser(currentUser);
        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Log in and save the session
  const login = async (email, password) => {
    const response = await loginUser(email, password);

    if (!response.token) {
      throw new Error(
        "Login response did not contain a token. Check your backend response."
      );
    }

    localStorage.setItem("token", response.token);

    try {
      let loggedInUser = response.user;

      // If login doesn't return user details, fetch them separately
      if (!loggedInUser) {
        const userResponse = await getCurrentUser();
        loggedInUser = userResponse.user ?? userResponse;
      }

      if (!loggedInUser || typeof loggedInUser !== "object") {
        throw new Error("Unable to retrieve the logged-in user's details.");
      }

      localStorage.setItem("user", JSON.stringify(loggedInUser));
      setUser(loggedInUser);

      return response;
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      throw error;
    }
  };

  // Log out
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}