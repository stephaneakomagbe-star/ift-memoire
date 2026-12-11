const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
  } catch {
    throw new ApiError(0, "Le serveur est injoignable. Vérifiez votre connexion ou réessayez dans un instant.");
  }
  if (!res.ok) {
    let detail = "Une erreur est survenue.";
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : "Données invalides, vérifiez les champs.";
    } catch { /* corps vide */ }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  get: <T,>(p: string) => request<T>(p),
  post: <T,>(p: string, body?: unknown) => request<T>(p, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  patch: <T,>(p: string) => request<T>(p, { method: "PATCH" }),
};
