// ============================================================
// Session admin par JWT "brut" (type admin_session), SANS Clerk.
// Le token est gardé dans un cookie pour que le middleware puisse protéger les pages.
// Les claims lus ici (nom, email, role, exp) servent UNIQUEMENT à l'affichage :
// la vraie vérification de la signature se fait toujours côté backend.
// ============================================================
export const COOKIE = "planoka_admin_token";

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
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

// Enregistre le token ; le cookie expire en même temps que le JWT (claim exp)
export function saveToken(token: string) {
  const c = decodeToken(token);
  const maxAge = c ? Math.max(c.exp - Math.floor(Date.now() / 1000), 0) : 86400;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

export function clearSession() {
  document.cookie = `${COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

// Claims de l'admin connecté, ou null si absent / expiré
export function getClaims(): AdminClaims | null {
  const t = getToken();
  const c = t ? decodeToken(t) : null;
  if (!c || c.exp * 1000 <= Date.now()) return null;
  return c;
}
