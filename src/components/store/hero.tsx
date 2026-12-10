import Image from 'next/image';
import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import heroImage from '../../../public/hero/hero-campaign.jpg';

interface HeroProps {
  locale: Locale;
  kicker: string;
  description: string;
  shopNow: string;
  explore: string;
  points: string;
}

/**
 * Home page hero. Server component: no client JS. The campaign photo is a
 * statically imported local file, so Next.js knows its size (no layout shift),
 * serves AVIF/WebP at the right width, and it is fetched first (LCP image).
 */
export function Hero({ locale, kicker, description, shopNow, explore, points }: HeroProps) {
  const latin = locale === 'en';
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden bg-blush">
      <div className="relative mx-auto max-w-[1600px]">
        {/* Phone: photo on top (models in view); desktop: photo fills the whole hero. */}
        <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image
            src={heroImage}
            alt="Alpa Zone BD new season fashion collection"
            fill
            preload
            fetchPriority="high"
            placeholder="blur"
            quality={72}
            sizes="(min-width: 1600px) 1600px, 100vw"
            className="object-cover object-[78%_center] lg:object-right"
          />
          {/* Soft beige fade so the text side always stays readable. */}
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-blush to-transparent lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-3/5 lg:bg-gradient-to-r lg:from-blush lg:via-blush/80"
          />
        </div>

        <div className="container-page relative pb-10 pt-2 sm:pb-14 lg:flex lg:min-h-[620px] lg:items-center lg:py-24 xl:min-h-[680px]">
          <div className="max-w-xl">
            <span
              className={`hero-rise inline-flex items-center gap-3 font-semibold text-brand ${
                latin ? 'text-xs uppercase tracking-[0.3em]' : 'text-sm'
              }`}
            >
              <span aria-hidden className="h-px w-8 bg-brand" />
              {kicker}
            </span>
            <h1
              id="hero-title"
              className="hero-rise mt-4 font-display text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-ink [animation-delay:80ms] sm:text-6xl xl:text-7xl"
            >
              STYLE BEYOND <span className="italic text-brand">ORDINARY.</span>
            </h1>
            <p className="hero-rise mt-5 max-w-md text-base leading-relaxed text-ink/80 [animation-delay:160ms] sm:text-lg">
              {description}
            </p>
            <div className="hero-rise mt-8 flex flex-col gap-3 [animation-delay:240ms] sm:flex-row">
              <Link href="/products" className="btn-primary px-8 uppercase tracking-wider">
                {shopNow}
              </Link>
              <Link
                href="#collections"
                className="btn-outline border-ink/80 bg-transparent px-8 uppercase tracking-wider"
              >
                {explore}
              </Link>
            </div>
            <p className="hero-rise mt-6 text-xs text-ink/60 [animation-delay:320ms] sm:text-sm">{points}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
