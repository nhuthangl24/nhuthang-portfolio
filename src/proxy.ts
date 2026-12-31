import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ME_ONLY_PREFIXES = ["/thoughts", "/gallery", "/music", "/me", "/lixi"];
const MAIN_ONLY_PREFIXES = ["/cv", "/projects", "/blog", "/contact"];

function matchesPrefix(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/cv/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];
  const isLixiSubdomain = host.startsWith("lixi.");
  const isMeSubdomain = host.startsWith("me.");
  const isProductionMain =
    host === "nhuthangluu.id.vn" || host === "www.nhuthangluu.id.vn";

  if (isLixiSubdomain) {
    if (!pathname.startsWith("/lixi")) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = pathname === "/" ? "/lixi" : `/lixi${pathname}`;
      return NextResponse.rewrite(rewriteUrl);
    }
    return NextResponse.next();
  }

  if (isMeSubdomain) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-site-zone", "me");

    if (matchesPrefix(pathname, MAIN_ONLY_PREFIXES)) {
      return NextResponse.redirect(
        new URL(`https://nhuthangluu.id.vn${pathname}${search}`),
        308
      );
    }

    if (pathname === "/") {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = "/me";
      return NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      });
    }

    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  if (isProductionMain && matchesPrefix(pathname, ME_ONLY_PREFIXES)) {
    const targetPath = pathname === "/me" ? "/" : pathname;
    return NextResponse.redirect(
      new URL(`https://me.nhuthangluu.id.vn${targetPath}${search}`),
      308
    );
  }

  if (!isProductionMain && matchesPrefix(pathname, ME_ONLY_PREFIXES)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-site-zone", "me");
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
