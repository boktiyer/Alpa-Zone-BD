import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n/server';
import { site, whatsappLink } from '@/config/site';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  getSiteUrl,
  serializeJsonLd,
} from '@/lib/seo';
import { InfoPage } from '@/components/store/info-page';
import { FacebookIcon, InstagramIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title =
    locale === 'bn'
      ? 'যোগাযোগ ও কাস্টমার সার্ভিস'
      : 'Contact Us & Customer Service';
  const description =
    locale === 'bn'
      ? 'Alpa Zone BD কাস্টমার সার্ভিস ও যোগাযোগ — অর্ডার সহায়তা, সাইজ ও স্টক তথ্য, ডেলিভারি, রিটার্ন পলিসি ও অর্ডার ট্র্যাকিংয়ের জন্য ফোন বা WhatsApp করুন।'
      : 'Alpa Zone BD Customer Service & Contact — Call or message us on WhatsApp for order support, sizing, delivery info, return policy & order tracking in Bangladesh.';

  return {
    title,
    description,
    keywords: [
      'Alpa Zone BD Customer Service',
      'Alpa Zone Customer Support',
      'Alpa Zone Contact',
      'Customer Care BD',
      'আলপা জোন কাস্টমার সার্ভিস',
      'আলপা জোন যোগাযোগ',
      'কাস্টমার কেয়ার বাংলাদেশ',
    ],
    alternates: { canonical: '/contact' },
    openGraph: {
      title: `${title} | ${t.brand}`,
      description,
      type: 'website',
      url: '/contact',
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

// Contact details come from src/config/site.ts only — change them there.
export default async function ContactPage() {
  const { locale, t } = await getI18n();
  const bn = locale === 'bn';
  const row =
    'flex items-center gap-3 rounded-xl border border-border bg-page p-4 no-underline transition-colors hover:border-brand';
  const iconBox = 'grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white';
  const siteUrl = getSiteUrl();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ContactPage',
        name: bn ? 'যোগাযোগ ও কাস্টমার সার্ভিস — Alpa Zone BD' : 'Contact Us & Customer Service — Alpa Zone BD',
        description: t.footer.contactIntro,
        url: absoluteUrl('/contact'),
        mainEntity: { '@id': `${siteUrl}/#organization` },
      },
      buildOrganizationSchema(),
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.footer.contactUs, path: '/contact' },
        ],
        false,
      ),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <InfoPage title={t.footer.contactUs} homeLabel={t.nav.home}>
        <p>{t.footer.contactIntro}</p>

        <ul className="!ml-0 grid gap-3 sm:grid-cols-2 [&>li]:!ml-0 [&>li]:!list-none">
          <li>
            <a href={`tel:${site.phone}`} className={row}>
              <span className={iconBox}>
                <PhoneIcon className="size-5" />
              </span>
              <span>
                <span className="block text-sm text-zinc-600">{t.footer.phone}</span>
                <span className="block font-semibold text-ink">{site.phone}</span>
              </span>
            </a>
          </li>
          <li>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={row}>
              <span className={`${iconBox} !bg-whatsapp !text-ink`}>
                <WhatsAppIcon className="size-5" />
              </span>
              <span>
                <span className="block text-sm text-zinc-600">WhatsApp</span>
                <span className="block font-semibold text-ink">{t.footer.chatWhatsApp}</span>
              </span>
            </a>
          </li>
          <li>
            <a href={site.facebook} target="_blank" rel="noopener noreferrer" className={row}>
              <span className={iconBox}>
                <FacebookIcon className="size-5" />
              </span>
              <span>
                <span className="block text-sm text-zinc-600">Facebook</span>
                <span className="block font-semibold text-ink">{t.footer.follow}</span>
              </span>
            </a>
          </li>
          {site.instagram && (
            <li>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" className={row}>
                <span className={iconBox}>
                  <InstagramIcon className="size-5" />
                </span>
                <span>
                  <span className="block text-sm text-zinc-600">Instagram</span>
                  <span className="block font-semibold text-ink">{t.footer.follow}</span>
                </span>
              </a>
            </li>
          )}
        </ul>

        <section>
          <h2>{t.footer.orderHelp}</h2>
          <p>
            {t.footer.orderHelpText}{' '}
            <Link href="/track-order" className="font-semibold text-brand hover:underline">
              {t.nav.track} →
            </Link>
          </p>
          <p className="mt-2">
            {t.footer.paymentNumber}: <span className="font-semibold text-ink">{site.paymentNumber}</span>
          </p>
          <p className="mt-2">
            {bn ? 'ডেলিভারি, ক্যাশ অন ডেলিভারি ও রিটার্ন নিয়ম জানতে দেখুন: ' : 'See our policies for delivery, Cash on Delivery & returns: '}
            <Link href="/return-policy" className="font-semibold text-brand hover:underline">
              {t.footer.returnPolicy}
            </Link>
            {' · '}
            <Link href="/terms" className="font-semibold text-brand hover:underline">
              {t.footer.terms}
            </Link>
          </p>
        </section>
      </InfoPage>
    </>
  );
}
