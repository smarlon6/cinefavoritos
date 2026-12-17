import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Nome do cookie definido em lib/session.ts (aqui não importamos o Firebase Admin)
const SESSION_COOKIE = "session";

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;

  // API: responde 401 em JSON
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  // Páginas: manda para o login e depois volta para onde o usuário estava
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/favoritos/:path*", "/api/favoritos/:path*"],
};