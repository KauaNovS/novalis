import { NextRequest, NextResponse } from 'next/server';

/** Keep uploaded files behind the authorized asset handler, even for legacy URLs. */
export function proxy(request: NextRequest) {
  const relativePath = request.nextUrl.pathname.replace(/^\/uploads\/?/, '');
  const destination = request.nextUrl.clone();
  destination.pathname = `/api/assets/${relativePath}`;
  return NextResponse.rewrite(destination);
}

export const config = {
  matcher: ['/uploads/:path*'],
};
