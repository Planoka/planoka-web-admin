// ============================================================
// Client HTTP unique. Variable d'env (.env.local) :
//   NEXT_PUBLIC_API_URL=https://planoka-api.vercel.app   (SANS /api, il est ajouté ici)
// Ton backend répond toujours sous la forme { success, data, timestamp } :
// la fonction api() renvoie directement le contenu de "data".
// Le token admin (JWT) est lu dans le cookie de session (lib/session.ts).
// ============================================================
import { clearSession, getToken } from "@/lib/session";

const BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? "https://planoka-api.vercel.app").replace(/\/$/, "") + "/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

// Envoie la requête et renvoie la réponse COMPLÈTE (avec success, data, meta...)
export async function apiRaw<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  // Token refusé par le backend (expiré / invalide) → on ferme la session
  if (res.status === 401 && token && typeof window !== "undefined") {
    clearSession();
    window.location.href = "/login";
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    // NestJS renvoie "message" en texte ou en tableau (erreurs de validation)
    const msg = Array.isArray(err.message) ? err.message.join(", ") : err.message;
    throw new ApiError(res.status, msg ?? `Erreur ${res.status}`);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

// Même chose, mais renvoie uniquement le contenu de "data" quand l'enveloppe existe
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const body = await apiRaw<unknown>(path, options);
  if (body && typeof body === "object" && !Array.isArray(body) && "success" in body && "data" in body) {
    return (body as { data: T }).data;
  }
  return body as T;
}

export const fetcher = <T,>(path: string) => api<T>(path);
