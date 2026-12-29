import React from 'react';
import { notFound } from 'next/navigation';
import { fetchGraphQL, resolveWpImageUrl, rewriteWpHtmlImages } from './../../../../../lib/api';
import ProductViewClient from './ProductViewClient';
import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

const GET_PRODUCT_AND_RELATED = `
  query GetProductAndRelated($id: ID!) {
    vpemProduct(id: $id, idType: SLUG) {
      title
      slug
      content
      featuredImage {
        node {
          sourceUrl
        }
      }
      productBrands {
        nodes {
          name
          slug
        }
      }
      productData {
        productSku
        regularPrice
        b2bPrice
        stockStatus
        productBrand
        rmaApiSupport
        warrantyPeriod
        techSpecs
        youtubeUrl
        datasheetPdf {
          node {
            mediaItemUrl
          }
        }
        productImage1 { node { sourceUrl } }
        productImage2 { node { sourceUrl } }
        productImage3 { node { sourceUrl } }
      }
    }
    vpemProducts(first: 100) {
      nodes {
        title
        slug
        featuredImage {
          node {
            sourceUrl
          }
        }
        productBrands {
          nodes {
            name
            slug
          }
        }
        productData {
          productSku
          regularPrice
          b2bPrice
          stockStatus
          productBrand
        }
      }
    }
  }
`;

/**
 * Chuẩn hóa nội dung Tech Specs từ WordPress thành danh sách <ul><li>
 * dù admin nhập dạng <ul><li>, từng đoạn <p>, thẻ <br> hay xuống dòng thuần.
 */
function formatTechSpecsHtml(rawHtml?: string | null): string {
  if (!rawHtml || !rawHtml.trim()) return '';

  const trimmed = rawHtml.trim();

  // Nếu đã có sẵn danh sách <ul> hoặc <ol>, giữ nguyên cấu trúc gốc
  if (/<ul[\s>]|<ol[\s>]/i.test(trimmed)) {
    return trimmed;
  }

  // Tách các dòng theo </p>, <br>, hoặc ký tự xuống dòng \n
  const items = trimmed
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
    .replace(/<\/?p[^>]*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*–—]+/, '').trim())
    .filter(Boolean);

  if (items.length === 0) return '';

  return `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`;
}

// HÀM TẠO METADATA ĐỘNG TỪ GRAPHQL
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const data = await fetchGraphQL(GET_PRODUCT_AND_RELATED, { id: slug }, 300, ['products']);
    const product = data?.vpemProduct;

    if (!product) {
      return { title: 'Không tìm thấy sản phẩm' };
    }

    const imageUrl = product.featuredImage?.node?.sourceUrl
      ? product.featuredImage.node.sourceUrl.replace('http://', 'https://')
      : '/logo.png';

    return {
      title: product.title,
      description: `Mua ${product.title} chính hãng tại VPEM Corporation. SKU: ${product.productData?.productSku || 'Đang cập nhật'}.`,
      openGraph: {
        title: product.title,
        description: `Mua ${product.title} chính hãng tại VPEM Corporation. SKU: ${product.productData?.productSku || 'Đang cập nhật'}.`,
        images: [
          {
            url: imageUrl,
            width: 800,
            height: 600,
            alt: product.title,
          },
        ],
        type: 'article',
      },
    };
  } catch {
    return { title: 'Sản phẩm | VPEM' };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  const data = await fetchGraphQL(GET_PRODUCT_AND_RELATED, { id: slug }, 300, ['products']);
  const fetchedProduct = data?.vpemProduct;
  const allProducts = data?.vpemProducts?.nodes || [];

  if (!fetchedProduct) {
    notFound();
  }

  const { title, productData, content, featuredImage, productBrands } = fetchedProduct;

  const rawGallery = [
    featuredImage?.node?.sourceUrl,
    productData?.productImage1?.node?.sourceUrl,
    productData?.productImage2?.node?.sourceUrl,
    productData?.productImage3?.node?.sourceUrl,
  ]
    .filter(Boolean)
    .map((url) => resolveWpImageUrl(url));

  const gallery =
    rawGallery.length > 0 ? rawGallery : ['https://placehold.co/600x400?text=No+Image'];

  // Ưu tiên lấy Thương hiệu từ Taxonomy WordPress, nếu chưa tích mới lùi về ACF hoặc 'VPEM'
  const currentBrand =
    productBrands?.nodes?.[0]?.name || productData?.productBrand?.trim() || 'VPEM';

  let mappedStockStatus = productData?.stockStatus || 'Liên hệ';
  if (locale === 'en') {
    if (mappedStockStatus.includes('Sẵn kho') || mappedStockStatus.toLowerCase().includes('sẵn')) {
      mappedStockStatus = 'In Stock';
    } else {
      mappedStockStatus = 'Contact Us';
    }
  }

  const displayContent = rewriteWpHtmlImages(content);
  const formattedTechSpecs = formatTechSpecsHtml(productData?.techSpecs);

  const product = {
    title: title,
    slug: slug,
    sku: productData?.productSku || 'Đang cập nhật',
    brand: currentBrand,
    regular_price: Number(productData?.regularPrice) || 0,
    b2b_price: Number(productData?.b2bPrice) || 0,
    stock_status: mappedStockStatus,
    rma_ready: productData?.rmaApiSupport === true,
    warranty: productData?.warrantyPeriod
      ? `${productData.warrantyPeriod} ${locale === 'vi' ? 'Tháng' : 'Months'}`
      : locale === 'vi'
      ? 'Tiêu chuẩn'
      : 'Standard',
    datasheet_url: productData?.datasheetPdf?.node?.mediaItemUrl
      ? productData.datasheetPdf.node.mediaItemUrl.replace('http://', 'https://')
      : null,
    gallery: gallery,
    content: displayContent || '',
    tech_specs: formattedTechSpecs,
    youtube_url: productData?.youtubeUrl || null,
  };

  const relatedProducts = allProducts
    .filter((p: any) => {
      const pBrand =
        p.productBrands?.nodes?.[0]?.name || p.productData?.productBrand?.trim() || 'VPEM';
      return pBrand.toLowerCase() === currentBrand.toLowerCase() && p.slug !== slug;
    })
    .slice(0, 6)
    .map((p: any) => {
      let rStock = p.productData?.stockStatus || 'Liên hệ';
      if (locale === 'en') {
        rStock =
          rStock.includes('Sẵn kho') || rStock.toLowerCase().includes('sẵn')
            ? 'In Stock'
            : 'Contact Us';
      }
      return {
        title: p.title,
        slug: p.slug,
        image: resolveWpImageUrl(
          p.featuredImage?.node?.sourceUrl,
          'https://placehold.co/600x400?text=No+Image'
        ),
        sku: p.productData?.productSku || '',
        price: Number(p.productData?.regularPrice) || 0,
        b2b_price: Number(p.productData?.b2bPrice) || 0,
        status: rStock,
      };
    });

  return <ProductViewClient product={product} relatedProducts={relatedProducts} locale={locale} />;
}