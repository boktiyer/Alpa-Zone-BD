import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans, Hind_Siliguri } from 'next/font/google';
import { getI18n } from '@/i18n/server';
import { I18nProvider } from '@/i18n/provider';
import { RecoveryLinkCatcher } from '@/components/recovery-link-catcher';
import { PwaRegister } from '@/components/pwa-register';
import { BRAND_NAME, getSiteUrl } from '@/lib/seo';
import './globals.css';

// Bangla text (body and headings).
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind',
  display: 'swap',
});

// English body text. Bangla letters fall back to Hind Siliguri (see --font-sans).
const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
  display: 'swap',
});

// English headings. Bangla letters fall back to Hind Siliguri (see --font-display).
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const siteUrl = getSiteUrl();
  const defaultTitle =
    locale === 'bn'
      ? 'Alpa Zone BD — অনলাইন শপিং বাংলাদেশ ও ফ্যাশন ক্লথিং স্টোর'
      : 'Alpa Zone BD — Online Shopping Bangladesh & Fashion Store';
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

  return {
    metadataBase: new URL(siteUrl),
    title: { default: defaultTitle, template: `%s | ${t.brand}` },
    description: t.metaDescription,
    applicationName: t.brand,
    keywords: [
      'Alpa Zone BD',
      'Alpa Zone',
      'AlpaZoneBD',
      'আলপা জোন বিডি',
      'আলপা জোন',
      'Online Shopping Bangladesh',
      'Online Fashion Store',
      'Online Clothing Store Bangladesh',
      "Men's Fashion Bangladesh",
      "Women's Fashion Bangladesh",
      'Kids Clothing Bangladesh',
      'অনলাইন শপিং বাংলাদেশ',
      'অনলাইন পোশাকের শপ',
      'ছেলেদের পোশাক',
      'মেয়েদের পোশাক',
    ],
    authors: [{ name: BRAND_NAME, url: siteUrl }],
    creator: BRAND_NAME,
    publisher: BRAND_NAME,
    category: 'shopping',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      siteName: t.brand,
      title: defaultTitle,
      description: t.metaDescription,
      type: 'website',
      url: '/',
      locale: locale === 'bn' ? 'bn_BD' : 'en_US',
      alternateLocale: locale === 'bn' ? ['en_US'] : ['bn_BD'],
      images: [
        {
          url: '/brand/logo-wide.jpg',
          alt: 'Alpa Zone BD — Online Shopping & Fashion Store Bangladesh',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description: t.metaDescription,
      images: ['/brand/logo-wide.jpg'],
    },
    ...(googleVerification ? { verification: { google: googleVerification } } : {}),
    formatDetection: { telephone: false },
    // Installed on an iPhone home screen: open full screen like an app.
    appleWebApp: { capable: true, title: 'Alpa Zone BD', statusBarStyle: 'default' },
    // Next.js now writes only "mobile-web-app-capable"; older iPhones still read this one.
    other: { 'apple-mobile-web-app-capable': 'yes' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#6D0F2B',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getI18n();

  return (
    <html lang={locale} className={`${hind.variable} ${dmSans.variable} ${cormorant.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <I18nProvider locale={locale} t={t}>
          <RecoveryLinkCatcher />
          <PwaRegister />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
