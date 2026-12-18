import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SITE_CONFIGS } from '@/data/sites';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = (searchParams.get('slug') || '').trim().toLowerCase();
  const redirectParam = searchParams.get('redirect') || '/';
  const safeRedirect = redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : '/';

  // Unknown or misspelt slug (e.g. "bhavbhumi"): don't silently fall back to
  // Mangalam City — send the user to the All Maps page instead.
  if (!slug || !SITE_CONFIGS[slug]) {
    return NextResponse.redirect(new URL('/maps', request.url));
  }

  const cookieStore = await cookies();
  cookieStore.set('testSiteSlug', slug, { path: '/' });

  // Redirect to the requested path (default '/') after setting the cookie
  return NextResponse.redirect(new URL(safeRedirect, request.url));
}
