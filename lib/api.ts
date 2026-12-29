import { cache } from 'react';

const API_URL = process.env.NEXT_PUBLIC_WORDPRESS_API_URL || 'https://data.vpem.vn/graphql';
const DEFAULT_FETCH_TIMEOUT_MS = 8000;

const executeGraphQL = cache(
  async (
    query: string,
    serializedVariables: string,
    revalidateTime: number,
    serializedTags: string
  ) => {
    const variables = serializedVariables ? JSON.parse(serializedVariables) : {};
    const tags = serializedTags ? serializedTags.split(',').filter(Boolean) : [];

    const fetchOptions: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(DEFAULT_FETCH_TIMEOUT_MS),
    };

    if (revalidateTime === 0) {
      fetchOptions.cache = 'no-store';
    } else {
      fetchOptions.next = {
        revalidate: revalidateTime,
        tags,
      };
    }

    const res = await fetch(API_URL, fetchOptions);
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      const preview = (await res.text().catch(() => '')).slice(0, 200);
      console.error(`WordPress GraphQL HTTP ${res.status}:`, preview);
      throw new Error(`WordPress API returned HTTP ${res.status}`);
    }

    if (!contentType.toLowerCase().includes('application/json')) {
      const preview = (await res.text().catch(() => '')).slice(0, 200);
      console.error(`WordPress GraphQL returned non-JSON (${contentType}):`, preview);
      throw new Error('WordPress API did not return JSON');
    }

    const json = await res.json();
    if (json.errors) {
      console.error('Lỗi GraphQL:', json.errors);
      throw new Error('Không thể lấy dữ liệu từ WordPress API');
    }
    return json.data;
  }
);

/**
- Hàm lấy dữ liệu từ WordPress GraphQL tích hợp Caching của Next.js
- @param query Câu lệnh GraphQL
- @param variables Biến truyền vào
- @param revalidateTime Thời gian lưu bộ nhớ tạm (giây). Mặc định 60s. Truyền 0 để cập nhật tức thì (0s).
- @param tags Nhãn để xóa cache chủ động (On-demand Revalidation)
 */
export async function fetchGraphQL(
  query: string,
  variables: any = {},
  revalidateTime: number = 60,
  tags: string[] = []
) {
  return executeGraphQL(
    query,
    JSON.stringify(variables || {}),
    revalidateTime,
    tags.join(',')
  );
}

/**
 * Chuyển đổi URL ảnh từ data.vpem.vn sang route proxy nội bộ /api/image-proxy
 * để loại bỏ hoàn toàn lỗi 403 Forbidden do Hotlink Protection / Referer.
 */
export function resolveWpImageUrl(url?: string | null, fallbackUrl?: string): string {
  if (!url || !url.trim()) {
    return fallbackUrl || '';
  }

  const normalized = url.trim().replace(/^http:\/\//i, 'https://');

  if (normalized.startsWith('/api/image-proxy')) {
    return normalized;
  }

  try {
    const parsed = new URL(normalized);
    if (
      parsed.hostname.toLowerCase() === 'data.vpem.vn' ||
      parsed.hostname.toLowerCase() === 'www.data.vpem.vn'
    ) {
      return `/api/image-proxy?url=${encodeURIComponent(normalized)}`;
    }
  } catch {
    // Giữ nguyên nếu là đường dẫn tương đối nội bộ (/pic/..., /logo.png)
  }

  return normalized;
}

/**
 * Tự động viết lại toàn bộ src và srcset của ảnh từ data.vpem.vn bên trong nội dung HTML WordPress
 */
export function rewriteWpHtmlImages(html?: string | null): string {
  if (!html) return '';

  return html.replace(
    /https?:\/\/(?:www\.)?data\.vpem\.vn\/wp-content\/uploads\/[^\s"'<>)]+/gi,
    (match) => {
      const httpsUrl = match.replace(/^http:\/\//i, 'https://');
      return `/api/image-proxy?url=${encodeURIComponent(httpsUrl)}`;
    }
  );
}