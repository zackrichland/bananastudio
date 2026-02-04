import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Middleware disabled - no auth required for now
// To re-enable auth, import updateSession from @/lib/supabase/middleware
// and call it here

export function middleware(request: NextRequest) {
  // Pass through all requests without modification
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match nothing for now (effectively disabled)
    "/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
