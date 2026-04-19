import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { redisRest } from '@/lib/redis';

// Middleware runs on the Edge Runtime
export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  
  // Get hostname of request (e.g. branch1.shinwari.com, or customdomain.com)
  const hostname = request.headers.get('host') || '';

  // Exclude static files, Next.js internals, and auth routes from strict tenant resolution
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.includes('.') || 
    url.pathname.startsWith('/api/auth')
  ) {
    return NextResponse.next();
  }

  let tenantId = 'default-tenant'; // Fallback

  try {
    // Attempt to resolve tenant from Edge cache (Upstash Redis)
    const cachedTenantId = await redisRest.get(`tenant:domain:${hostname}`);
    if (cachedTenantId) {
      tenantId = cachedTenantId as string;
    } else {
      // If not in cache, fallback to simple subdomain matching for now
      // In production, you would fetch from DB and cache the result in Redis
      const subdomain = hostname.split('.')[0];
      if (subdomain && subdomain !== 'localhost:3000' && !hostname.includes('vercel.app')) {
        tenantId = `tenant-${subdomain}`;
      }
    }
  } catch (err) {
    console.error('[Middleware] Error resolving tenant from Redis:', err);
  }

  // Attach the tenant_id as a header so Server Components and API routes can read it
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-tenant-id', tenantId);

  // If using App Router domain-based routing, you could rewrite:
  // return NextResponse.rewrite(new URL(`/${tenantId}${url.pathname}`, request.url), { ... })

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
