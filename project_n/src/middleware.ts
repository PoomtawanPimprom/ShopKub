import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

const LOGIN_REQUIRED_PREFIXES = ["/profile", "/store/manage", "/store/create"];
const USER_ROLE_ID = "1";

/**
 * /store/manage/product/:storeId/... carries the store id in the middle of the
 * path; every other /store/manage/... page ends with it.
 */
function getManagedStoreId(pathname: string): string | undefined {
  const segments = pathname.split("/");
  return pathname.startsWith("/store/manage/product")
    ? segments[4]
    : segments[segments.length - 1];
}

export async function middleware(request: NextRequest) {
  const user = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });
  const { pathname } = request.nextUrl;
  const redirectTo = (path: string) =>
    NextResponse.redirect(new URL(path, request.url));

  if (
    !user &&
    LOGIN_REQUIRED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return redirectTo("/login");
  }

  // Sellers may only manage their own store.
  if (pathname.startsWith("/store/manage")) {
    const ownsStore =
      user?.storeId && getManagedStoreId(pathname) === `${user.storeId}`;
    if (!ownsStore) {
      return redirectTo("/");
    }
  }

  if (
    pathname.startsWith("/admin") &&
    (!user || user.roleId === USER_ROLE_ID)
  ) {
    return redirectTo("/");
  }

  return NextResponse.next();
}
