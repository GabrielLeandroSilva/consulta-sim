import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAuthRoute = req.nextUrl.pathname.startsWith("/api/auth");

  if (isAuthRoute) return NextResponse.next();

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  return NextResponse.next();
});

// O next-pwa gera sw.js, workbox-<hash>.js e swe-worker-<hash>.js em public/.
// Eles precisam ser públicos; sem isso, uma requisição sem sessão para /sw.js
// cai no redirect para /login e o navegador rejeita o service worker.
export const config = {
  matcher: [
    "/((?!login|_next/static|_next/image|icons|manifest\\.json|favicon\\.ico|sw\\.js|workbox-[^/]+\\.js|swe-worker-[^/]+\\.js).*)",
  ],
};
