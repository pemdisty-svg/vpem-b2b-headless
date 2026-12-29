import React from 'react';
import { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isVi = locale === 'vi';
  const title = isVi ? 'Liên hệ' : 'Contact Us';
  const description = isVi
    ? 'Liên hệ đội ngũ tư vấn B2B của VPEM Corporation về giải pháp phân phối thiết bị công nghệ và báo giá đại lý.'
    : 'Contact VPEM Corporation B2B team for technology hardware distribution, enterprise solutions, and partner quotations.';

  return {
    title,
    description,
    openGraph: {
      title: `${title} | VPEM Corporation`,
      description,
      url: isVi ? 'https://vpem.vn/contact' : 'https://vpem.vn/en/contact',
      locale: isVi ? 'vi_VN' : 'en_US',
      type: 'website',
    },
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
