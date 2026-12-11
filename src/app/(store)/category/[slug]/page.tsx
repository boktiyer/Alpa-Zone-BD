import { categoryPath, categorySlugCandidates } from '@/lib/category-url';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getI18n } from '@/i18n/server';
import { tr } from '@/i18n/config';
import { categoryHasProducts, getCategories, getStockedCategoryIds } from '@/lib/queries';
import { whatsappLink } from '@/config/site';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  getCategorySeo,
  getSiteUrl,
  serializeJsonLd,
} from '@/lib/seo';
import { WhatsAppIcon } from '@/components/icons';
import { ProductListing, type ListingSearchParams } from '@/components/store/product-listing';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [{ locale, t }, categories] = await Promise.all([getI18n(), getCategories()]);
  const category = categories.find((item) => categorySlugCandidates(slug).includes(item.slug));
  if (!category) return {};

  const parent = categories.find((item) => item.id === category.parent_id);
  const seo = getCategorySeo(category, parent, locale);
  const canonical = categoryPath(category.slug);
  const ogImage = category.image_url || '/brand/logo-wide.jpg';

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical },
    openGraph: {
      title: `${seo.title} | ${t.brand}`,
      description: seo.description,
      type: 'website',
      url: canonical,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seo.title} | ${t.brand}`,
      description: seo.description,
      images: [ogImage],
    },
    robots: Object.keys(query).length > 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [{ locale, t }, categories, stocked] = await Promise.all([
    getI18n(),
    getCategories(),
    getStockedCategoryIds(),
  ]);

  const category = categories.find((item) => categorySlugCandidates(slug).includes(item.slug));
  if (!category) notFound();

  const parent = categories.find((item) => item.id === category.parent_id);
  const children = categories.filter((item) => item.parent_id === category.id);
  // A section with no products yet shows "Coming soon" until the first one is added.
  const comingSoon = !categoryHasProducts(categories, category.id, stocked);
  const name = tr(category, 'name', locale);
  const seo = getCategorySeo(category, parent, locale);
  const canonical = categoryPath(category.slug);
  const siteUrl = getSiteUrl();

  const breadcrumbItems = [
    { name: t.nav.home, path: '/' },
    ...(parent ? [{ name: tr(parent, 'name', locale), path: categoryPath(parent.slug) }] : []),
    { name, path: canonical },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name,
        description: seo.description,
        url: absoluteUrl(canonical),
        isPartOf: { '@id': `${siteUrl}/#website` },
      },
      buildBreadcrumbSchema(breadcrumbItems, false),
    ],
  };

  return (
    <div className="container-page pt-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-brand">
          {t.nav.home}
        </Link>
        {parent && (
          <>
            <span className="mx-1.5">/</span>
            <Link href={categoryPath(parent.slug)} className="hover:text-brand">
              {tr(parent, 'name', locale)}
            </Link>
          </>
        )}
        <span className="mx-1.5">/</span>
        <span className="text-ink">{tr(category, 'name', locale)}</span>
      </nav>

      <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{tr(category, 'name', locale)}</h1>

      {children.length > 0 && (
        <ul aria-label={t.category.subCategories} className="mt-4 flex flex-wrap gap-2">
          {children.map((child) => (
            <li key={child.id}>
              <Link
                href={categoryPath(child.slug)}
                className="flex items-center gap-2 rounded-full border border-gold bg-blush px-4 py-1.5 text-sm font-medium text-brand-dark hover:border-brand"
              >
                {tr(child, 'name', locale)}
                {!categoryHasProducts(categories, child.id, stocked) && (
                  <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold leading-none text-brand-dark">
                    {t.category.comingSoon}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {comingSoon ? (
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-gold/60 bg-white p-6 text-center sm:p-8">
          <span className="inline-block rounded-full bg-gold px-4 py-1 text-sm font-semibold text-brand-dark">
            {t.category.comingSoon}
          </span>
          <p className="mt-4 font-display text-2xl font-bold text-brand">{name}</p>
          <p className="mt-2 text-zinc-700">{t.category.comingSoonText}</p>
          <a
            href={whatsappLink(`${name} — ${t.category.comingSoon}?`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-5"
          >
            <WhatsAppIcon className="size-5" />
            WhatsApp
          </a>
        </div>
      ) : (
        // Products of this category and all its sub-categories.
        <ProductListing
          searchParams={query}
          basePath={categoryPath(category.slug)}
          fixedCategory={category}
        />
      )}
    </div>
  );
}
