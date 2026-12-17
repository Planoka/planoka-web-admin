import { NextResponse } from "next/server";

const API_ORIGIN = (
  process.env.PLANOKA_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://planoka-api.vercel.app"
).replace(/\/+$/, "");
const BASE = `${API_ORIGIN}/api/admin`;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "La requête de connexion est invalide." }, { status: 400 });
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  let response: Response;
  try {
    response = await fetch(`${BASE}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
      },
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

  const nestedData =
    payload.success && typeof payload.data === "object" && payload.data
      ? (payload.data as Record<string, unknown>)
      : null;

  const token = (payload as { accessToken?: string; access_token?: string; token?: string })
    .accessToken ?? (payload as { access_token?: string }).access_token
    ?? (payload as { token?: string }).token
    ?? (nestedData
      ? (nestedData.accessToken ?? nestedData.access_token ?? nestedData.token)
      : undefined);

  if (typeof token !== "string" || !token) {
    return NextResponse.json({ message: "Réponse inattendue du serveur (token introuvable)." }, { status: 401 });
  }

  const user = nestedData?.user ?? payload.user ?? null;
  const result = NextResponse.json({ success: true, user });
  result.cookies.set("planoka_admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return result;
}
