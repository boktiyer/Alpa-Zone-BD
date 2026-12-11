import type { Metadata } from 'next';
import { getI18n } from '@/i18n/server';
import { absoluteUrl, buildBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { TrackForm } from '@/components/store/track-form';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title =
    locale === 'bn'
      ? 'অর্ডার ট্র্যাকিং ও ডেলিভারি তথ্য'
      : 'Order Tracking & Delivery Status';
  const description =
    locale === 'bn'
      ? 'Alpa Zone BD অর্ডার ট্র্যাক করুন — আপনার অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে পার্সেলের বর্তমান অবস্থা ও ডেলিভারি তথ্য দেখুন।'
      : 'Track your Alpa Zone BD order online — enter your order number and mobile number to check live order and delivery status in Bangladesh.';

  return {
    title,
    description,
    keywords: [
      'Order Tracking',
      'Order Support Bangladesh',
      'Alpa Zone BD Order Tracking',
      'অর্ডার ট্র্যাকিং',
      'অর্ডার সংক্রান্ত তথ্য',
    ],
    alternates: { canonical: '/track-order' },
    openGraph: {
      title: `${title} | ${t.brand}`,
      description,
      type: 'website',
      url: '/track-order',
      images: ['/brand/logo-wide.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${t.brand}`,
      description,
      images: ['/brand/logo-wide.jpg'],
    },
  };
}

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const [{ locale, t }, params] = await Promise.all([getI18n(), searchParams]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: locale === 'bn' ? 'অর্ডার ট্র্যাকিং — Alpa Zone BD' : 'Order Tracking — Alpa Zone BD',
        description: t.track.intro,
        url: absoluteUrl('/track-order'),
      },
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.nav.track, path: '/track-order' },
        ],
        false,
      ),
    ],
  };

  return (
    <div className="container-page max-w-3xl pt-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <h1 className="text-2xl font-bold sm:text-3xl">{t.track.title}</h1>
      <p className="mt-2 text-zinc-600">{t.track.intro}</p>
      <div className="mt-5">
        <TrackForm defaultOrderNumber={typeof params.order === 'string' ? params.order : ''} />
      </div>
    </div>
  );
}
