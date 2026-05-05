import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Reject absurd OG requests early (query-string abuse, log noise). Aligned with route handler cap. */
const MAX_OG_URL_LENGTH = 4096;

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/card/og") {
    const len = request.nextUrl.toString().length;
    if (len > MAX_OG_URL_LENGTH) {
      return new NextResponse("URI too long", {
        status: 414,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/card/og",
};
