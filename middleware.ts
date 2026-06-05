import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const ALLOWED_ROLES = ["DIRECTOR", "OPERATOR", "EXECUTIVE", "TEACHER"];

export default withAuth(
  function middleware(req) {
    const role = req.nextauth.token?.role as string | undefined;

    if (!role || !ALLOWED_ROLES.includes(role)) {
      return NextResponse.redirect(new URL("/login?error=access_denied", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/students/:path*", "/lesson-requests/:path*"],
};
