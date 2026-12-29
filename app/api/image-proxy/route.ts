import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_HOSTS = new Set(['data.vpem.vn', 'www.data.vpem.vn']);

const UPSTREAM_TIMEOUT_MS = 8000;

async function fetchUpstreamImage(url: string, withReferer: boolean) {
  const headers: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
  };

  if (withReferer) {
    headers['Referer'] = 'https://data.vpem.vn/';
  }

  return fetch(url, {
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
}

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get('url');

  if (!rawUrl) {
    return new NextResponse('Missing url parameter', { status: 400 });
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(rawUrl.replace(/^http:\/\//i, 'https://'));
  } catch {
    return new NextResponse('Invalid url parameter', { status: 400 });
  }

  // Bảo mật SSRF: Chỉ cho phép proxy ảnh từ data.vpem.vn
  if (!ALLOWED_HOSTS.has(targetUrl.hostname.toLowerCase())) {
    return new NextResponse('Host not allowed', { status: 403 });
  }

  try {
    // Lần 1: Gọi kèm Referer nội bộ data.vpem.vn
    let upstreamResponse = await fetchUpstreamImage(targetUrl.toString(), true);
    let contentType = upstreamResponse.headers.get('content-type') || '';

    // Lần 2 (Dự phòng): Nếu bị chặn hoặc trả về HTML chống bot, thử gọi lại không gửi Referer
    if (!upstreamResponse.ok || !contentType.toLowerCase().startsWith('image/')) {
      upstreamResponse = await fetchUpstreamImage(targetUrl.toString(), false);
      contentType = upstreamResponse.headers.get('content-type') || '';
    }

    if (!upstreamResponse.ok) {
      return new NextResponse(`Upstream image error: ${upstreamResponse.status}`, {
        status: upstreamResponse.status,
      });
    }

    if (!contentType.toLowerCase().startsWith('image/')) {
      return new NextResponse('Upstream did not return a valid image', {
        status: 502,
      });
    }

    const imageBuffer = await upstreamResponse.arrayBuffer();

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=604800, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Image proxy error:', error);
    return new NextResponse('Failed to fetch upstream image', { status: 502 });
  }
}