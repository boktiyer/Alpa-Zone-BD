import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n/server';
import { formatPrice } from '@/lib/format';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  getSiteUrl,
  serializeJsonLd,
} from '@/lib/seo';
import { CheckIcon, TruckIcon, WhatsAppIcon } from '@/components/icons';
import { designs, fabrics, jerseyCopy } from './data';
import { JerseyBuilder } from './jersey-builder';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const copy = jerseyCopy(locale);
  const title =
    locale === 'bn'
      ? 'কাস্টম টিম জার্সি বাংলাদেশ — সাবলিমেশন জার্সি'
      : 'Custom Team Jersey Bangladesh — Full Sublimation';
  const description = `${copy.tagline} ${copy.intro}`;

  return {
    title,
    description,
    keywords: [
      'Custom Jersey Bangladesh',
      'Team Jersey BD',
      'Sublimation Jersey Bangladesh',
      'কাস্টম জার্সি',
      'টিম জার্সি বাংলাদেশ',
      t.brand,
    ],
    alternates: { canonical: '/custom-jersey' },
    openGraph: {
      title: `${title} | ${t.brand}`,
      description,
      type: 'website',
      url: '/custom-jersey',
      images: [designs[0].src],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${t.brand}`,
      description,
      images: [designs[0].src],
    },
  };
}

// Custom team jerseys. Separate from the shop: no cart, no checkout —
// customers send an inquiry on WhatsApp and the shop confirms the order.
export default async function CustomJerseyPage() {
  const { locale, t } = await getI18n();
  const copy = jerseyCopy(locale);
  const price = (amount: number) => formatPrice(amount, locale);
  const allPrices = fabrics.flatMap((f) => [
    f.prices.round.half,
    f.prices.round.full,
    f.prices.polo.half,
    f.prices.polo.full,
  ]);
  const lowPrice = Math.min(...allPrices);
  const highPrice = Math.max(...allPrices);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: locale === 'bn' ? 'কাস্টম টিম জার্সি — Alpa Zone BD' : 'Custom Team Jersey — Alpa Zone BD',
        description: copy.intro,
        url: absoluteUrl('/custom-jersey'),
        brand: { '@type': 'Brand', name: t.brand },
        image: designs.slice(0, 4).map((d) => absoluteUrl(d.src)),
        offers: {
          '@type': 'AggregateOffer',
          url: absoluteUrl('/custom-jersey'),
          priceCurrency: 'BDT',
          lowPrice,
          highPrice,
          availability: 'https://schema.org/InStock',
          seller: { '@id': `${siteUrl}/#organization` },
        },
      },
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.nav.customJersey, path: '/custom-jersey' },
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
      {/* ---- Hero ---- */}
      <section className="bg-brand-dark text-white">
        <div className="container-page py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:text-gold">
              {t.nav.home}
            </Link>
            <span className="mx-1.5">/</span>
            <span className="text-white">{t.nav.customJersey}</span>
          </nav>
          <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-2 font-display text-xl italic text-gold sm:text-2xl">{copy.tagline}</p>
          <p className="mt-4 max-w-2xl text-white/85">{copy.intro}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a href="#designs" className="btn-secondary">
              {copy.exploreDesigns}
            </a>
            <a href="#order" className="btn-whatsapp">
              <WhatsAppIcon className="size-5" />
              {copy.orderWhatsApp}
            </a>
          </div>
          <ul className="mt-7 grid gap-2 text-sm sm:grid-cols-3 sm:gap-4">
            {[copy.highlightMin, copy.highlightDelivery, copy.highlightFree].map((text) => (
              <li key={text} className="flex items-center gap-2">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold text-brand-dark">
                  <CheckIcon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JerseyBuilder copy={copy} locale={locale}>
        {/* ---- Pricing ---- */}
        <section id="pricing" className="container-page scroll-mt-32 pt-12">
          <h2 className="font-display text-2xl font-bold text-brand sm:text-3xl">{copy.pricingTitle}</h2>
          <p className="mt-1 text-zinc-700">{copy.pricingNote}</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {fabrics.map((fabric) => (
              <div key={fabric.id} className="overflow-hidden rounded-2xl border border-border bg-white">
                <h3 className="bg-brand px-4 py-3 font-sans text-base font-semibold text-white">{fabric.name}</h3>
                <table className="w-full text-sm sm:text-base">
                  <thead>
                    <tr className="bg-blush text-left text-ink">
                      <th scope="col" className="px-4 py-2.5 font-semibold">
                        {copy.type}
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                        {copy.halfSleeve}
                      </th>
                      <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                        {copy.fullSleeve}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(['round', 'polo'] as const).map((collar) => (
                      <tr key={collar}>
                        <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
                          {collar === 'round' ? copy.roundNeck : copy.poloCollar}
                        </th>
                        <td className="px-3 py-3 text-right font-bold text-brand">
                          {price(fabric.prices[collar].half)}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-brand">
                          {price(fabric.prices[collar].full)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm font-semibold text-brand-dark">
            {copy.minHint}
          </p>
        </section>

        {/* ---- Delivery ---- */}
        <section className="container-page pt-10">
          <div className="rounded-2xl border border-gold/60 bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-brand">
              <TruckIcon className="size-7 shrink-0 text-gold-deep" />
              {copy.deliveryTitle}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[copy.deliveryRegular, copy.deliveryStart, copy.deliveryIncluded, copy.deliveryNoExtra].map(
                (text) => (
                  <li key={text} className="flex gap-2.5 text-zinc-700">
                    <CheckIcon className="mt-0.5 size-5 shrink-0 text-brand" />
                    <span>{text}</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>
      </JerseyBuilder>
    </>
  );
}
