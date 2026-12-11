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

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title = locale === 'bn' ? 'আমাদের সম্পর্কে — Alpa Zone BD' : 'About Alpa Zone BD — Online Fashion Store';
  const description =
    locale === 'bn'
      ? 'Alpa Zone BD (আলপা জোন বিডি) সম্পর্কে জানুন — বাংলাদেশের একটি অনলাইন ফ্যাশন ও ক্লথিং শপ। ছেলেদের, মেয়েদের ও শিশুদের পোশাক সারা দেশে ডেলিভারি।'
      : 'Learn about Alpa Zone BD — an online clothing & fashion store in Bangladesh offering men’s, women’s & kids apparel with nationwide Cash on Delivery.';

  return {
    title: t.footer.aboutUs,
    description,
    keywords: [
      'Alpa Zone BD',
      'Alpa Zone Bangladesh',
      'Alpa Zone Online Shop',
      'আলপা জোন বিডি',
      'Online Fashion Store Bangladesh',
    ],
    alternates: { canonical: '/about' },
    openGraph: {
      title,
      description,
      type: 'website',
      url: '/about',
      images: ['/brand/logo-wide.jpg'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-wide.jpg'],
    },
  };
}

export default async function AboutPage() {
  const { locale, t } = await getI18n();
  const bn = locale === 'bn';
  const link = 'font-semibold text-brand hover:underline';
  const siteUrl = getSiteUrl();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        name: bn ? 'আমাদের সম্পর্কে — Alpa Zone BD' : 'About Us — Alpa Zone BD',
        url: absoluteUrl('/about'),
        mainEntity: { '@id': `${siteUrl}/#organization` },
      },
      buildOrganizationSchema(),
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.footer.aboutUs, path: '/about' },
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
      <InfoPage title={t.footer.aboutUs} homeLabel={t.nav.home}>
        <p>
          {bn
            ? 'Alpa Zone BD একটি অনলাইন ফ্যাশন শপ। আমরা মেয়েদের, ছেলেদের ও শিশুদের পোশাক এবং ফ্যাশন এক্সেসরিজ সারা বাংলাদেশে পৌঁছে দিই।'
            : 'Alpa Zone BD is an online fashion shop. We deliver clothing and fashion accessories for women, men and kids all over Bangladesh.'}
        </p>

        <section>
          <h2>{bn ? 'আমরা যা করি' : 'What we do'}</h2>
          <ul>
            <li>
              {bn
                ? 'বাছাই করা ট্রেন্ডি পোশাক, সাশ্রয়ী দামে।'
                : 'Hand-picked, trendy clothing at affordable prices.'}
            </li>
            <li>
              {bn
                ? 'ঢাকার ভিতরে ও বাইরে সব জেলায় ডেলিভারি।'
                : 'Delivery to every district, inside and outside Dhaka.'}
            </li>
            <li>
              {bn
                ? 'বিকাশ, নগদ অথবা ক্যাশ অন ডেলিভারিতে পেমেন্ট (ডেলিভারির সময় পণ্য দেখে পরিশোধের সুবিধা)।'
                : 'Pay with bKash, Nagad or Cash on Delivery (inspect your item at delivery before paying the balance).'}
            </li>
          </ul>
          <p className="mt-2">
            <Link href="/products" className={link}>
              {t.nav.shop}
            </Link>
            {' · '}
            <Link href="/return-policy" className={link}>
              {t.footer.returnPolicy}
            </Link>
            {' · '}
            <Link href="/terms" className={link}>
              {t.footer.terms}
            </Link>
          </p>
        </section>

        <section>
          <h2>{t.footer.contact}</h2>
          <ul>
            <li>
              {bn ? 'ফোন' : 'Phone'}:{' '}
              <a href={`tel:${site.phone}`} className={link}>
                {site.phone}
              </a>
            </li>
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={link}>
                WhatsApp
              </a>
            </li>
            <li>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" className={link}>
                Facebook
              </a>
            </li>
            <li>
              <Link href="/contact" className={link}>
                {t.footer.contactUs} →
              </Link>
            </li>
          </ul>
        </section>
      </InfoPage>
    </>
  );
}
