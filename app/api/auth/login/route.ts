import { NextResponse } from "next/server";

const BASE = "https://planoka-api.vercel.app/api/admin";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "La requête de connexion est invalide." }, { status: 400 });
  }

  let response: Response;
  try {
    response = await fetch(`${BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch (error) {
    const cause = error instanceof Error && error.cause instanceof Error
      ? error.cause
      : undefined;
    console.error("[admin-login] Backend request failed", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : "Unknown error",
      causeCode: cause && "code" in cause ? cause.code : undefined,
      causeMessage: cause?.message,
    });
    return NextResponse.json(
      { message: "La connexion entre le serveur d’administration et l’API Planoka a échoué. Vérifiez les journaux du déploiement avec l’horodatage de cette tentative." },
      { status: 502 },
    );
  }

  const responseText = await response.text();
  let payload: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(responseText);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      payload = parsed as Record<string, unknown>;
    }
  } catch {
    // Vercel may return a plain-text error page for failed function invocations.
  }

  if (!payload) {
    if (!response.ok) {
      const requestId = response.headers.get("x-vercel-id");
      const message = response.status >= 500
        ? `Le serveur Planoka rencontre une erreur (HTTP ${response.status}). Réessayez plus tard.${requestId ? ` Référence : ${requestId}` : ""}`
        : `Le serveur Planoka a refusé la requête (HTTP ${response.status}).`;
      return NextResponse.json({ message }, { status: response.status });
    }
    return NextResponse.json(
      { message: "Le serveur Planoka a renvoyé une réponse invalide." },
      { status: 502 },
    );
  }
  if (!response.ok) {
    return NextResponse.json(payload, { status: response.status });
  }

  const token = (payload as { accessToken?: string; access_token?: string; token?: string })
    .accessToken ?? (payload as { access_token?: string }).access_token
    ?? (payload as { token?: string }).token
    ?? (payload.success && typeof payload.data === "object" && payload.data
      ? ((payload.data as Record<string, unknown>).accessToken
        ?? (payload.data as Record<string, unknown>).access_token
        ?? (payload.data as Record<string, unknown>).token)
      : undefined);

  if (typeof token !== "string" || !token) {
    return NextResponse.json({ message: "Réponse inattendue du serveur (token introuvable)." }, { status: 401 });
  }

  const result = NextResponse.json(payload);
  result.cookies.set("planoka_admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return result;
}
