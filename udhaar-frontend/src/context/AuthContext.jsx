import { createContext, useContext, useState, useCallback } from "react";
import * as authApi from "../api/auth.api";
import { setToken, clearToken } from "../api/axiosInstance";

const AuthContext = createContext(null);

const PROFILE_KEY = "udhaar_shopkeeper";

export function AuthProvider({ children }) {
  const [shopkeeper, setShopkeeper] = useState(() => {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [authError, setAuthError] = useState("");

  const persist = (token, profile) => {
    setToken(token);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    setShopkeeper(profile);
  };

  const signup = useCallback(async ({ name, shopName, phone, password }) => {
    setAuthError("");
    try {
      const { token, shopkeeper } = await authApi.signup({ name, shopName, phone, password });
      persist(token, shopkeeper);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.error || "Signup failed");
      return false;
    }
  }, []);

  const login = useCallback(async ({ phone, password }) => {
    setAuthError("");
    try {
      const { token, shopkeeper } = await authApi.login({ phone, password });
      persist(token, shopkeeper);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.error || "Login failed");
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    localStorage.removeItem(PROFILE_KEY);
    setShopkeeper(null);
  }, []);

  return (
    <AuthContext.Provider value={{ shopkeeper, signup, login, logout, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
