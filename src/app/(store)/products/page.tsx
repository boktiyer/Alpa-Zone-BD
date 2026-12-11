import type { Metadata } from 'next';
import { getI18n } from '@/i18n/server';
import { absoluteUrl, buildBreadcrumbSchema, getSiteUrl, serializeJsonLd } from '@/lib/seo';
import { ProductListing, type ListingSearchParams } from '@/components/store/product-listing';

type Props = { searchParams: Promise<ListingSearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ locale, t }, params] = await Promise.all([getI18n(), searchParams]);
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const hasParams = Object.keys(params).length > 0;

  const title = q
    ? `${t.list.resultsFor} “${q}”`
    : locale === 'bn'
      ? 'সব প্রোডাক্ট — অনলাইন শপিং বাংলাদেশ'
      : 'All Products — Online Fashion & Clothing Store Bangladesh';

  const description =
    locale === 'bn'
      ? 'Alpa Zone BD-এর সব পোশাক ও ফ্যাশন অ্যাক্সেসরিজ দেখুন — ছেলেদের টি-শার্ট, হুডি, পোলো, জ্যাকেট, মেয়েদের পোশাক ও শিশুদের পোশাক। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।'
      : "Browse all clothing and fashion accessories at Alpa Zone BD — men's T-shirts, hoodies, polos, jackets, women's fashion, kids clothing & watches with Cash on Delivery in Bangladesh.";

  return {
    title,
    description,
    keywords: [
      'Alpa Zone BD products',
      'Online Shopping Bangladesh',
      'Clothing Online Shopping',
      "Men's Clothing Online Bangladesh",
      "Women's Clothing Online",
      'Kids Clothing Bangladesh',
      'অনলাইন পোশাকের শপ',
    ],
    alternates: { canonical: '/products' },
    openGraph: {
      title: `${title} | ${t.brand}`,
      description,
      type: 'website',
      url: '/products',
      images: ['/brand/logo-wide.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${t.brand}`,
      description,
      images: ['/brand/logo-wide.jpg'],
    },
    // Filtered / searched lists are endless variations of one page.
    robots: hasParams ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const [{ locale, t }, params] = await Promise.all([getI18n(), searchParams]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: locale === 'bn' ? 'সব প্রোডাক্ট — Alpa Zone BD' : 'All Products — Alpa Zone BD',
        url: absoluteUrl('/products'),
        isPartOf: { '@id': `${getSiteUrl()}/#website` },
      },
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.list.title, path: '/products' },
        ],
        false,
      ),
    ],
  };

  return (
    <div className="container-page pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <h1 className="text-2xl font-bold sm:text-3xl">{t.list.title}</h1>
      <ProductListing searchParams={params} basePath="/products" />
    </div>
  );
}
