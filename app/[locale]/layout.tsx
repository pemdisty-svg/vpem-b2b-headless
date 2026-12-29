import AuthProvider from '../../components/AuthProvider';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { Metadata } from 'next';

import "../globals.css";

import VpemHeader from '../../components/layout/VpemHeader'; 
import VpemFooter from '../../components/layout/VpemFooter'; 
import QuoteCartDrawer from '../../components/cart/QuoteCartDrawer';

import NoelSnowfall from '../../components/NoelSnowfall';

// 2. Cấu hình SEO Metadata toàn cục song ngữ VN/EN cho website
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isVi = locale === 'vi';
  const defaultTitle = isVi
    ? 'VPEM Corporation - Hệ sinh thái phân phối công nghệ'
    : 'VPEM Corporation - Technology Distribution Ecosystem';
  const defaultDescription = isVi
    ? 'Nhà phân phối thiết bị công nghệ chính hãng, giải pháp B2B tối ưu tại Việt Nam.'
    : 'Leading distributor of genuine technology hardware and B2B enterprise solutions in Vietnam.';

  return {
    metadataBase: new URL('https://vpem.vn'),
    title: {
      template: '%s | VPEM Corporation',
      default: defaultTitle,
    },
    description: defaultDescription,
    openGraph: {
      title: 'VPEM Corporation',
      description: defaultDescription,
      url: isVi ? 'https://vpem.vn' : 'https://vpem.vn/en',
      siteName: 'VPEM Corporation',
      images: [{ url: '/logo.png', width: 800, height: 600, alt: 'VPEM Corporation' }],
      locale: isVi ? 'vi_VN' : 'en_US',
      type: 'website',
    },
  };
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; 
}) {
  const { locale } = await params;
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className="bg-gray-50 text-pem-dark antialiased flex flex-col min-h-screen">
        <NoelSnowfall />
        <AuthProvider>
          <NextIntlClientProvider messages={messages}>
            
            <VpemHeader />
            
            <main className="flex-grow">
              {children}
            </main>

            <VpemFooter />
            
            <QuoteCartDrawer />

          </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}