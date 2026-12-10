// Sans cookie de session → /login. Avec cookie → on évite de rester sur /login.
// (Next 16 : renomme ce fichier en proxy.ts et la fonction en "proxy".)
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const connecte = req.cookies.has("planoka_admin_token");
  const surLogin = req.nextUrl.pathname.startsWith("/login");
  if (!connecte && !surLogin) return NextResponse.redirect(new URL("/login", req.url));
  if (connecte && surLogin) return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
