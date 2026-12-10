// ============================================================
// Session admin par JWT "brut" (type admin_session), SANS Clerk.
// Le token est gardé dans un cookie pour que le middleware puisse protéger les pages.
// Les claims lus ici (nom, email, role, exp) servent UNIQUEMENT à l'affichage :
// la vraie vérification de la signature se fait toujours côté backend.
// ============================================================
export const COOKIE = "planoka_admin_token";
export const COOKIE_SESSION = "planoka_admin_session";

export interface AdminClaims {
  sub: string; email: string; role: string; nom: string;
  type: string; iat: number; exp: number;
}

// Décode la partie centrale (payload) du JWT, sans vérifier la signature
export function decodeToken(token: string): AdminClaims | null {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(b64).split("").map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
    );
    return JSON.parse(json);
  } catch { return null; }
}

export function getToken(): string | null {
  return null;
}

export function clearSession() {
  void fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
}

// Claims de l'admin connecté, ou null si absent / expiré
export function getClaims(): AdminClaims | null {
  return null;
}
