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
  } catch {
    return NextResponse.json(
      { message: "Impossible de joindre le serveur Planoka. Réessayez dans quelques instants." },
      { status: 502 },
    );
  }

  const payload = await response.json().catch(() => null) as Record<string, unknown> | null;
  if (!payload) {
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
