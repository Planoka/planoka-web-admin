import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://planoka-api.vercel.app/api";

async function forward(request: NextRequest, path: string[]) {
  const cookieStore = await cookies();
  const token = cookieStore.get("planoka_admin_session")?.value;
  if (!token) return NextResponse.json({ message: "Session expirée" }, { status: 401 });

  const isPublicRoute = path[0] === "public";
  const routePath = isPublicRoute ? path.slice(1) : path;
  const useApiRoot = isPublicRoute || routePath[0] === "upload" || routePath[0] === "categories";
  const base = useApiRoot ? API_BASE : `${API_BASE}/admin`;
  const upstreamUrl = new URL(`${base}/${routePath.map(encodeURIComponent).join("/")}${request.nextUrl.search}`);
  const contentType = request.headers.get("content-type");
  const body = ["GET", "HEAD"].includes(request.method)
    ? undefined
    : contentType?.startsWith("multipart/form-data")
      ? await request.arrayBuffer()
      : await request.text();
  let response: Response;
  try {
    response = await fetch(upstreamUrl, {
      method: request.method,
      headers: {
        ...(contentType ? { "Content-Type": contentType } : {}),
        Authorization: `Bearer ${token}`,
      },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { message: "Impossible de joindre le serveur Planoka. Réessayez dans quelques instants." },
      { status: 502 },
    );
  }
  const text = await response.text();
  return new NextResponse(text, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("Content-Type") ?? "application/json" },
  });
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return forward(request, (await context.params).path);
}
export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return forward(request, (await context.params).path);
}
export async function PATCH(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return forward(request, (await context.params).path);
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return forward(request, (await context.params).path);
}
