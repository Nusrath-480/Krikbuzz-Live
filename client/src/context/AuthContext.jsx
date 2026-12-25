import { useState, useEffect } from "react";

import { AuthContext } from "./authContextValue";
import * as authService from "../services/authService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("krikbuzz_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await authService.getCurrentUser();

        setUser(data.user);

      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("krikbuzz_token");
        }

        setUser(null);

      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);

    localStorage.setItem("krikbuzz_token", data.token);

    setUser(data.user);

    return data.user;
  };

  const signup = async (credentials) => {
    const data = await authService.signup(credentials);

    localStorage.setItem("krikbuzz_token", data.token);

    setUser(data.user);

    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("krikbuzz_token");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}