import React, { createContext, useContext, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Initialize from sessionStorage to persist on reload, but not on close/reopen
  const [token, setToken] = useState(sessionStorage.getItem("tailor_token"));
  const [loading, setLoading] = useState(false);

  // Clear legacy localStorage token if present
  React.useEffect(() => {
    if (localStorage.getItem("tailor_token")) {
      localStorage.removeItem("tailor_token");
    }
  }, []);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { username, password });
      setToken(res.data.token);
      sessionStorage.setItem("tailor_token", res.data.token);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    sessionStorage.removeItem("tailor_token");
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

