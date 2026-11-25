import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Cấu hình plugin đa ngôn ngữ
const withNextIntl = createNextIntlPlugin("./i18n.ts");

const config: NextConfig = {
  images: {
    // Tắt tối ưu hóa qua server để trình duyệt load ảnh trực tiếp
    unoptimized: true,
    // Cho phép Next.js 16 <Image> tải đường dẫn nội bộ có kèm query string (?url=...)
    localPatterns: [
      {
        pathname: "/api/image-proxy",
      },
      {
        pathname: "/pic/**",
      },
      {
        pathname: "/partners/**",
      },
      {
        pathname: "/**",
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'data.vpem.vn',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'beta.vpem.vn',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default withNextIntl(config);