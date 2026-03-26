import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const token = req.nextauth.token;
        const pathname = req.nextUrl.pathname;

        // 1. Protect all /owner/* UI routes
        // 2. Protect all /api/owner/* API routes
        const isAdminPath = pathname.startsWith("/owner") || pathname.startsWith("/api/owner");

        if (isAdminPath && token?.role !== "OWNER") {
            // If it's an API route, return 403 Forbidden
            if (pathname.startsWith("/api")) {
                return NextResponse.json(
                    { error: "Forbidden: Owner access required" },
                    { status: 403 }
                );
            }
            // If it's a UI route, redirect to customer dashboard or login
            return NextResponse.redirect(new URL("/login", req.url));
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
    matcher: ["/owner/:path*", "/api/owner/:path*"],
};
