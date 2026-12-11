import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "../services/api";

interface AuthState { email: string | null; loading: boolean; login: (e: string, p: string) => Promise<void>; logout: () => Promise<void> }
const Ctx = createContext<AuthState>(null!);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get<{ email: string }>("/auth/me").then((r) => setEmail(r.email)).catch((e) => { if (!(e instanceof ApiError)) console.error(e); }).finally(() => setLoading(false));
  }, []);
  const login = async (e: string, p: string) => { const r = await api.post<{ email: string }>("/auth/login", { email: e, password: p }); setEmail(r.email); };
  const logout = async () => { await api.post("/auth/logout"); setEmail(null); };
  return <Ctx.Provider value={{ email, loading, login, logout }}>{children}</Ctx.Provider>;
}
