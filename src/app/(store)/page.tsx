import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getI18n } from '@/i18n/server';
import { tr } from '@/i18n/config';
import { getBanners, getCategories, getCategoryCovers, listProducts } from '@/lib/queries';
import { categoryPath } from '@/lib/category-url';
import { reviews } from '@/config/site';
import {
  buildOnlineStoreSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
  serializeJsonLd,
} from '@/lib/seo';
import { BannerSlider } from '@/components/store/banner-slider';
import { Hero } from '@/components/store/hero';
import { ProductGrid } from '@/components/store/product-card';
import { Reveal } from '@/components/reveal';
import { CashIcon, CheckIcon, ReturnIcon, StarIcon, TruckIcon, WhatsAppIcon } from '@/components/icons';
import { formatPrice } from '@/lib/format';
import { designs, fabrics, jerseyCopy } from './custom-jersey/data';
import type { ProductCardData } from '@/types/database';

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getI18n();
  const title =
    locale === 'bn'
      ? 'Alpa Zone BD | অনলাইন শপিং বাংলাদেশ — ছেলেদের, মেয়েদের ও শিশুদের পোশাক'
      : 'Alpa Zone BD | Online Shopping Bangladesh — Fashion & Clothing Store';
  const description =
    locale === 'bn'
      ? 'Alpa Zone BD (আলপা জোন বিডি) — বাংলাদেশের বিশ্বস্ত অনলাইন শপিং ও ফ্যাশন শপ। ছেলেদের টি-শার্ট, হুডি, পোলো, পাঞ্জাবি, মেয়েদের পোশাক, শিশুদের পোশাক ও ঘড়ি কিনুন ক্যাশ অন ডেলিভারিতে।'
      : "Alpa Zone BD — Trusted online shopping & clothing fashion store in Bangladesh. Shop men's T-shirts, hoodies, polos, panjabi, women's wear, kids clothing & watches with Cash on Delivery.";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      type: 'website',
      url: '/',
      images: [
        {
          url: '/brand/logo-wide.jpg',
          alt: 'Alpa Zone BD — Online Shopping & Clothing Store Bangladesh',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-wide.jpg'],
    },
  };
}

export default async function HomePage() {
  const [{ locale, t }, banners, categories, newest, discounted] = await Promise.all([
    getI18n(),
    getBanners(),
    getCategories(),
    listProducts({ sort: 'newest', pageSize: 8 }),
    listProducts({ sort: 'discount', discountOnly: true, pageSize: 8 }),
  ]);
  const topCategories = categories.filter((category) => !category.parent_id);
  const covers = await getCategoryCovers(categories);
  const jersey = jerseyCopy(locale);
  const jerseyFrom = Math.min(...fabrics.map((fabric) => fabric.prices.round.half));

  const heading = 'text-2xl font-bold text-brand-dark sm:text-3xl';
  // Wide letter spacing suits English capitals but splits Bangla letters apart.
  const eyebrow = `mb-1 block font-semibold text-gold-deep ${
    locale === 'en' ? 'text-xs uppercase tracking-[0.2em]' : 'text-sm'
  }`;

  const productSection = (
    kicker: string,
    title: string,
    href: string,
    products: ProductCardData[],
  ) => (
    <Reveal as="section" className="container-page pt-14">
      <div className="flex items-end justify-between gap-3 border-b border-border pb-3">
        <div>
          <span className={eyebrow}>{kicker}</span>
          <h2 className={heading}>{title}</h2>
        </div>
        <Link
          href={href}
          className="shrink-0 text-sm font-semibold text-brand transition-colors hover:text-brand-dark hover:underline"
        >
          {t.home.viewAll} →
        </Link>
      </div>
      <div className="mt-5">
        <ProductGrid products={products} locale={locale} t={t} />
      </div>
    </Reveal>
  );

  const reasons = [
    { icon: TruckIcon, title: t.home.whyDeliveryTitle, text: t.home.whyDeliveryText },
    { icon: CashIcon, title: t.home.whyCodTitle, text: t.home.whyCodText },
    {
      icon: ReturnIcon,
      title: t.home.whyReturnTitle,
      text: t.home.whyReturnText,
      href: '/return-policy',
    },
    { icon: WhatsAppIcon, title: t.home.whySupportTitle, text: t.home.whySupportText },
  ];

  // Lets Google show the shop name, logo, contact links, and internal search box.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(),
      buildOnlineStoreSchema(t.metaDescription, t.tagline),
      buildWebSiteSchema(),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <Hero
        locale={locale}
        kicker={t.home.heroKicker}
        description={t.home.heroDescription}
        shopNow={t.home.shopNow}
        explore={t.home.exploreCollection}
        points={t.home.heroPoints}
      />

      <section id="collections" className="container-page scroll-mt-24 pt-12">
        <span className={eyebrow}>{t.home.eyebrowCollection}</span>
        <h2 className={heading}>{t.home.shopByCategory}</h2>

        {topCategories.length === 0 ? (
          <p className="mt-4 rounded-xl bg-blush p-4 text-sm text-brand-dark">
            {t.home.noCategories}
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {topCategories.map((category) => {
              // The category's own picture, ready-made artwork, or a photo of one of
              // its products. With none of these the brand gradient shows instead.
              const cover = covers.get(category.id);
              return (
                <li key={category.id}>
                  <Link
                    href={categoryPath(category.slug)}
                    className="card-lift group flex aspect-square items-end rounded-xl bg-gradient-to-br from-brand to-brand-dark text-white"
                  >
                    <span className="absolute inset-0 overflow-hidden rounded-xl">
                      {cover && (
                        <Image
                          src={cover}
                          alt={`${tr(category, 'name', locale)} — ${t.brand}`}
                          fill
                          sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
                          className={`object-cover transition-transform duration-500 ease-soft group-hover:scale-105 ${
                            // Artwork is centred; product photos keep the top (faces) in view.
                            cover.startsWith('/categories/') ? 'object-center' : 'object-top'
                          }`}
                        />
                      )}
                      {/* Dark fade at the bottom so the name is always readable. */}
                      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    </span>
                    <span className="relative p-3 text-base font-bold leading-tight sm:p-4 sm:text-lg">
                      {tr(category, 'name', locale)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Admin-managed banners (offers / featured collections) below the hero. */}
      {banners.length > 0 && (
        <div className="pt-8">
          <BannerSlider banners={banners} />
        </div>
      )}

      {/* Custom Jersey promo — leads to /custom-jersey */}
      <Reveal as="section" className="container-page pt-14">
        <div className="relative overflow-hidden rounded-2xl bg-brand-dark text-white">
          <span
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgb(211_177_123/0.22),transparent_55%)]"
          />
          <div className="relative grid items-center gap-6 p-5 sm:p-8 lg:grid-cols-2 lg:gap-10 lg:p-10">
            <div>
              <span className="inline-block rounded-full bg-gold px-3 py-1 text-xs font-semibold text-brand-dark">
                {jersey.homeEyebrow}
              </span>
              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-4xl">{jersey.title}</h2>
              <p className="mt-1 font-display text-lg italic text-gold sm:text-xl">{jersey.tagline}</p>
              <p className="mt-3 text-sm text-white/85 sm:text-base">
                {jersey.fromPrice.replace('{price}', formatPrice(jerseyFrom, locale))} ·{' '}
                {jersey.highlightMin}
              </p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {[jersey.highlightFree, jersey.highlightDelivery].map((text) => (
                  <li key={text} className="flex items-center gap-2">
                    <CheckIcon className="size-4 shrink-0 text-gold" />
                    {text}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/custom-jersey" className="btn-secondary">
                  {jersey.exploreDesigns} →
                </Link>
                <Link href="/custom-jersey#order" className="btn-whatsapp">
                  <WhatsAppIcon className="size-5" />
                  {jersey.orderWhatsApp}
                </Link>
              </div>
            </div>

            <Link href="/custom-jersey" aria-label={jersey.exploreDesigns} className="grid grid-cols-3 gap-2 sm:gap-3">
              {designs.slice(0, 3).map((design) => (
                <span key={design.id} className="relative aspect-[3/4] overflow-hidden rounded-xl bg-white">
                  <Image
                    src={design.src}
                    alt={
                      locale === 'bn'
                        ? `Alpa Zone BD কাস্টম জার্সি ডিজাইন ${design.id}`
                        : `Alpa Zone BD custom jersey design ${design.id}`
                    }
                    fill
                    sizes="(min-width: 1024px) 190px, 31vw"
                    className="object-cover transition-transform duration-500 ease-soft hover:scale-105"
                  />
                </span>
              ))}
            </Link>
          </div>
        </div>
      </Reveal>

      {newest.products.length === 0 ? (
        <section className="container-page pt-10">
          <p className="rounded-xl bg-blush p-4 text-sm text-brand-dark">{t.home.noProducts}</p>
        </section>
      ) : (
        productSection(t.home.eyebrowLatest, t.home.newArrivals, '/products', newest.products)
      )}

      {discounted.products.length > 0 &&
        productSection(t.home.eyebrowOffers, t.home.discounted, '/products?discount=1&sort=discount', discounted.products)}

      {/* Why shop with us */}
      <Reveal as="section" className="mt-16 border-y border-border bg-blush py-12">
        <div className="container-page text-center">
          <span className={eyebrow}>{t.home.eyebrowPromise}</span>
          <h2 className={heading}>{t.home.whyTitle}</h2>
          <ul className="stagger mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {reasons.map(({ icon: IconComponent, title, text, href }) => {
              const body = (
                <>
                  <span className="grid size-12 place-items-center rounded-full bg-brand text-gold ring-4 ring-gold/25">
                    <IconComponent className="size-6" />
                  </span>
                  <span className="mt-3 block font-semibold text-brand-dark">{title}</span>
                  <span className="mt-1 block text-sm text-zinc-700">{text}</span>
                </>
              );
              const box =
                'flex h-full flex-col items-center rounded-xl border border-border bg-white p-4 text-center sm:p-5';
              return (
                <li key={title}>
                  {href ? (
                    <Link href={href} className={`${box} transition-colors hover:border-gold`}>
                      {body}
                    </Link>
                  ) : (
                    <div className={box}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>

      {/* Customer reviews — only real ones, added in src/config/site.ts */}
      {reviews.length > 0 && (
        <Reveal as="section" className="container-page pt-12">
          <h2 className={`${heading} text-center`}>{t.home.reviewsTitle}</h2>
          <ul className="stagger mt-6 grid gap-3 sm:gap-4 md:grid-cols-3">
            {reviews.map((review) => (
              <li
                key={`${review.name}-${review.text.slice(0, 20)}`}
                className="flex flex-col rounded-xl border border-border bg-white p-5"
              >
                <span
                  className="flex gap-0.5 text-gold"
                  role="img"
                  aria-label={`${review.rating} / 5`}
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <StarIcon
                      key={index}
                      className={`size-5 ${index < review.rating ? '' : 'opacity-25'}`}
                    />
                  ))}
                </span>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-700">“{review.text}”</p>
                <p className="mt-4 font-semibold text-brand-dark">
                  {review.name}
                  {review.place && (
                    <span className="font-normal text-zinc-500"> · {review.place}</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </>
  );
}
