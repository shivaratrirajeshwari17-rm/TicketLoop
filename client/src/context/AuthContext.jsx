import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem("ticketloop_token");
    if (!token) return setLoading(false);
    api.get("/auth/me").then(({ data }) => setUser(data.user)).catch(() => localStorage.removeItem("ticketloop_token")).finally(() => setLoading(false));
  }, []);
  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    localStorage.setItem("ticketloop_token", data.token); setUser(data.user); return data.user;
  };
  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("ticketloop_token", data.token); setUser(data.user); return data.user;
  };
  const logout = () => { localStorage.removeItem("ticketloop_token"); setUser(null); };
  const refresh = async () => { const { data } = await api.get("/auth/me"); setUser(data.user); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
