import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const CLIENT_PREFIXES = [
  "/dashboard",
  "/meus-cursos",
  "/cursos",
  "/materiais",
  "/comunicados",
  "/perfil",
  "/eventos",
  "/ajuda",
];

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;
  const isLoggedIn = !!session?.user;
  const role = session?.user?.role;

  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isClientRoute = CLIENT_PREFIXES.some((prefix) =>
    nextUrl.pathname.startsWith(prefix)
  );

  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", nextUrl));
    }
    if (role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    }
  }

  if (isClientRoute && !isLoggedIn) {
    const redirectUrl = new URL("/login", nextUrl);
    redirectUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if ((nextUrl.pathname === "/login" || nextUrl.pathname === "/cadastro") && isLoggedIn) {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin" : "/dashboard", nextUrl)
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/meus-cursos/:path*",
    "/cursos/:path*",
    "/materiais/:path*",
    "/comunicados/:path*",
    "/perfil/:path*",
    "/eventos/:path*",
    "/ajuda/:path*",
    "/login",
    "/cadastro",
  ],
};
