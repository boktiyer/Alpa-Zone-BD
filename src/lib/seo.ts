import { site } from '@/config/site';
import { tr, type Locale } from '@/i18n/config';
import { DELIVERY_CHARGE, type Category } from '@/types/database';

export const DEFAULT_SITE_URL = 'https://www.alpazonebd.online';
export const BRAND_NAME = site.name;

export const BRAND_ALTERNATE_NAMES = [
  'Alpa Zone',
  'AlpaZoneBD',
  'AlpaZone',
  'Alpa Zone Bangladesh',
  'Alpa Zone Online Shop',
  'Alpa Zone Clothing',
  'Alpa Zone Fashion',
  'আলপা জোন বিডি',
  'আলপা জোন',
  'আলপা জোন অনলাইন শপ',
];

/** Canonical base URL without trailing slash. Falls back to the live domain in production. */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (!raw) return DEFAULT_SITE_URL;
  if (
    process.env.NODE_ENV === 'production' &&
    /^https?:\/\/(localhost(?::\d+)?|[^/]+\.vercel\.app)$/i.test(raw)
  ) {
    return DEFAULT_SITE_URL;
  }
  return raw;
}

/** Resolve a site-relative path or URL into an absolute URL. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getSiteUrl()}${normalized}`;
}

/** Collapse whitespace, strip decorative symbols/emoji, and trim cleanly at a word boundary. */
export function cleanMetaText(text: string | null | undefined, maxLength = 158): string {
  if (!text) return '';
  const cleaned = text
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, ' ')
    .replace(/[📌🧵⚖️🎨👕🧥✋❄️✨🌡️📏✓💥🔥⭐]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length <= maxLength) return cleaned;
  const slice = cleaned.slice(0, Math.max(0, maxLength - 1));
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,;:\-–—]+$/g, '').trim()}…`;
}

/** Serialize JSON-LD safely for inline `<script type="application/ld+json">`. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Format Bangladeshi mobile number (`01XXXXXXXXX`) to international E.164 (`+8801XXXXXXXXX`). */
export function getIntlPhone(): string {
  const digits = site.phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('01')) {
    return `+880${digits.slice(1)}`;
  }
  return site.phone;
}

function socialProfiles(): string[] {
  return [site.facebook, site.instagram].filter(Boolean);
}

/** Organization JSON-LD node with real contact point and brand name variations. */
export function buildOrganizationSchema() {
  const siteUrl = getSiteUrl();
  const sameAs = socialProfiles();
  return {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: siteUrl,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/brand/logo.png'),
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: getIntlPhone(),
        contactType: 'customer service',
        areaServed: 'BD',
        availableLanguage: ['Bengali', 'English'],
        url: absoluteUrl('/contact'),
      },
    ],
  };
}

/** OnlineStore JSON-LD node for Alpa Zone BD. */
export function buildOnlineStoreSchema(description: string, slogan: string) {
  const siteUrl = getSiteUrl();
  const sameAs = socialProfiles();
  return {
    '@type': 'OnlineStore',
    '@id': `${siteUrl}/#store`,
    name: BRAND_NAME,
    alternateName: ['আলপা জোন বিডি', 'Alpa Zone Online Shop', 'Alpa Zone Clothing'],
    description,
    slogan,
    url: siteUrl,
    logo: absoluteUrl('/brand/logo.png'),
    image: absoluteUrl('/brand/logo-wide.jpg'),
    telephone: getIntlPhone(),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    areaServed: {
      '@type': 'Country',
      name: 'Bangladesh',
    },
    currenciesAccepted: 'BDT',
    paymentAccepted: 'Cash on Delivery, bKash, Nagad',
    parentOrganization: {
      '@id': `${siteUrl}/#organization`,
    },
  };
}

/** WebSite JSON-LD node with internal product SearchAction. */
export function buildWebSiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: BRAND_NAME,
    alternateName: 'আলপা জোন বিডি',
    inLanguage: ['bn-BD', 'en-BD'],
    publisher: {
      '@id': `${siteUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/products?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

/** BreadcrumbList JSON-LD object (standalone or embeddable in `@graph`). */
export function buildBreadcrumbSchema(items: { name: string; path: string }[], includeContext = true) {
  return {
    ...(includeContext ? { '@context': 'https://schema.org' } : {}),
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** OfferShippingDetails entries matching real Inside Dhaka / Outside Dhaka rates. */
export function buildShippingDetailsSchema() {
  const entries = [
    { name: 'Inside Dhaka Delivery', value: DELIVERY_CHARGE.dhaka },
    { name: 'Outside Dhaka Delivery (All Bangladesh)', value: DELIVERY_CHARGE.outside },
  ];
  return entries.map((entry) => ({
    '@type': 'OfferShippingDetails',
    shippingLabel: entry.name,
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: entry.value,
      currency: 'BDT',
    },
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'BD',
    },
  }));
}

/** MerchantReturnPolicy matching the 3-day return/exchange window on /return-policy. */
export function buildReturnPolicySchema() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'BD',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 3,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/ReturnShippingFees',
    merchantReturnLink: absoluteUrl('/return-policy'),
  };
}

export interface CategorySeo {
  title: string;
  description: string;
  keywords: string[];
}

const KNOWN_CATEGORY_SEO: Record<string, Record<Locale, CategorySeo>> = {
  'mens-clothing': {
    bn: {
      title: 'ছেলেদের পোশাক ও ফ্যাশন কালেকশন (Men’s Clothing)',
      description:
        'Alpa Zone BD-তে ছেলেদের টি-শার্ট, হুডি, পোলো শার্ট, জ্যাকেট, পাঞ্জাবি ও ঘড়ি কিনুন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
      keywords: [
        'ছেলেদের পোশাক',
        'ছেলেদের ফ্যাশন',
        "Men's Fashion Bangladesh",
        "Men's Clothing Online Bangladesh",
        'Alpa Zone BD',
      ],
    },
    en: {
      title: "Men's Clothing & Fashion Collection Bangladesh",
      description:
        "Shop men's T-shirts, hoodies, polo shirts, jackets, panjabi & watches online at Alpa Zone BD with Cash on Delivery across Bangladesh.",
      keywords: [
        "Men's Fashion Bangladesh",
        "Men's Clothing Online Bangladesh",
        "Men's Fashion Store BD",
        'ছেলেদের পোশাক',
        'Alpa Zone BD',
      ],
    },
  },
  'mens-t-shirt': {
    bn: {
      title: 'ছেলেদের টি-শার্ট ও ড্রপ শোল্ডার টি-শার্ট',
      description:
        'প্রিমিয়াম কটন, ড্রপ শোল্ডার ও প্রিন্টেড টি-শার্ট অনলাইনে কিনুন Alpa Zone BD থেকে। সারা দেশে ক্যাশ অন ডেলিভারি ও বিকাশ/নগদ পেমেন্ট।',
      keywords: [
        'টি শার্ট',
        'ছেলেদের টি শার্ট',
        'ওভারসাইজ টি শার্ট',
        'T-Shirt Online Bangladesh',
        "Men's T-Shirt",
      ],
    },
    en: {
      title: "Men's T-Shirts & Drop Shoulder T-Shirts Bangladesh",
      description:
        "Buy premium cotton, oversized, printed & drop-shoulder men's T-shirts online in Bangladesh from Alpa Zone BD with Cash on Delivery.",
      keywords: [
        'T-Shirt Online Bangladesh',
        "Men's T-Shirt",
        'Oversized T-Shirt',
        'Cotton T-Shirt',
        'ছেলেদের টি শার্ট',
      ],
    },
  },
  'mens-panjabi': {
    bn: {
      title: 'ছেলেদের পাঞ্জাবি কালেকশন (Men’s Panjabi)',
      description:
        'Alpa Zone BD-তে প্রিমিয়াম কটন ও স্টাইলিশ ছেলেদের পাঞ্জাবি কিনুন। ঈদ, জুমা ও উৎসবের জন্য সারা বাংলাদেশে ডেলিভারি।',
      keywords: ['ছেলেদের পাঞ্জাবি', 'কটন পাঞ্জাবি', "Men's Panjabi Bangladesh", 'Alpa Zone BD'],
    },
    en: {
      title: "Men's Panjabi Collection Online Bangladesh",
      description:
        "Shop premium cotton & stylish men's panjabi online in Bangladesh at Alpa Zone BD. Nationwide delivery & Cash on Delivery.",
      keywords: ["Men's Panjabi Bangladesh", 'Cotton Panjabi BD', 'ছেলেদের পাঞ্জাবি', 'Alpa Zone BD'],
    },
  },
  'mens-watch': {
    bn: {
      title: 'ছেলেদের ঘড়ি ও হাতঘড়ি (Men’s Watches Bangladesh)',
      description:
        'Alpa Zone BD-তে স্টাইলিশ ও প্রিমিয়াম ছেলেদের হাতঘড়ি অনলাইনে কিনুন। সারা বাংলাদেশে দ্রুত ডেলিভারি ও ক্যাশ অন ডেলিভারি।',
      keywords: ['ছেলেদের ঘড়ি', 'হাতঘড়ি', 'ফ্যাশন ঘড়ি', 'Watches Online Bangladesh', "Men's Watch"],
    },
    en: {
      title: "Men's Watches Online Bangladesh — Fashion & Stylish Watches",
      description:
        "Buy stylish & premium men's watches online in Bangladesh from Alpa Zone BD. Nationwide delivery & Cash on Delivery available.",
      keywords: ['Watches Online Bangladesh', "Men's Watch", 'Fashion Watch', 'ছেলেদের ঘড়ি', 'Alpa Zone BD'],
    },
  },
  'womens-clothing': {
    bn: {
      title: 'মেয়েদের পোশাক ও ফ্যাশন কালেকশন (Women’s Clothing)',
      description:
        'Alpa Zone BD-তে মেয়েদের থ্রি-পিস, শাড়ি, হুডি, ড্রেস ও ব্যাগ কিনুন সাশ্রয়ী দামে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
      keywords: [
        'মেয়েদের পোশাক',
        'মেয়েদের ফ্যাশন',
        "Women's Fashion Bangladesh",
        "Women's Clothing Online",
        'Alpa Zone BD',
      ],
    },
    en: {
      title: "Women's Clothing & Fashion Collection Bangladesh",
      description:
        "Shop women's three piece, saree, hoodies, dresses & bags online at Alpa Zone BD with Cash on Delivery all over Bangladesh.",
      keywords: [
        "Women's Fashion Bangladesh",
        "Women's Clothing Online",
        'Ladies Fashion Bangladesh',
        'মেয়েদের পোশাক',
        'Alpa Zone BD',
      ],
    },
  },
  'womens-three-piece': {
    bn: {
      title: 'মেয়েদের থ্রি-পিস কালেকশন (Three Piece Bangladesh)',
      description:
        'নরম সুতি ও প্রিন্টেড মেয়েদের থ্রি-পিস অনলাইনে অর্ডার করুন Alpa Zone BD-তে। সারা দেশে হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি।',
      keywords: ['মেয়েদের থ্রি পিস', 'মেয়েদের ড্রেস', 'Three Piece Bangladesh', "Women's Clothing Online"],
    },
    en: {
      title: "Women's Three Piece Collection Online Bangladesh",
      description:
        "Order comfortable cotton & printed women's three piece online in Bangladesh at Alpa Zone BD. Cash on Delivery available.",
      keywords: ['Three Piece Bangladesh', "Women's Stylish Dress", 'Ladies Clothing Online', 'মেয়েদের থ্রি পিস'],
    },
  },
  'womens-saree': {
    bn: {
      title: 'মেয়েদের শাড়ি কালেকশন (Women’s Saree Bangladesh)',
      description:
        'উৎসব ও প্রতিদিনের পরার জন্য আকর্ষণীয় শাড়ি কিনুন Alpa Zone BD-তে। সারা বাংলাদেশে দ্রুত ডেলিভারি ও ক্যাশ অন ডেলিভারি।',
      keywords: ['মেয়েদের শাড়ি', 'শাড়ি অনলাইন শপ', 'Saree Online Bangladesh', "Women's Fashion Bangladesh"],
    },
    en: {
      title: "Women's Saree Collection Online Bangladesh",
      description:
        'Discover stylish sarees for festivals and everyday elegance at Alpa Zone BD with Cash on Delivery across Bangladesh.',
      keywords: ['Saree Online Bangladesh', "Women's Fashion Bangladesh", 'মেয়েদের শাড়ি', 'Alpa Zone BD'],
    },
  },
  'womens-bag': {
    bn: {
      title: 'মেয়েদের ব্যাগ ও ফ্যাশন অ্যাক্সেসরিজ',
      description:
        'Alpa Zone BD-তে স্টাইলিশ লেডিস ব্যাগ ও ফ্যাশন অ্যাক্সেসরিজ কিনুন অনলাইনে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা।',
      keywords: ['মেয়েদের ব্যাগ', 'ফ্যাশন অ্যাক্সেসরিজ', "Women's Fashion Accessories", 'Alpa Zone BD'],
    },
    en: {
      title: "Women's Bags & Fashion Accessories Bangladesh",
      description:
        "Shop trendy women's bags and fashion accessories online in Bangladesh at Alpa Zone BD with Cash on Delivery.",
      keywords: ["Women's Fashion Accessories", 'Fashion Accessories Bangladesh', 'মেয়েদের ব্যাগ', 'Alpa Zone BD'],
    },
  },
  kids: {
    bn: {
      title: 'বাচ্চাদের ও শিশুদের পোশাক (Kids Clothing Bangladesh)',
      description:
        'Alpa Zone BD-তে শিশু ও বাচ্চাদের আরামদায়ক শীতের সেট, রম্পার, টি-শার্ট ও জামা কিনুন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
      keywords: [
        'বাচ্চাদের পোশাক',
        'শিশুদের পোশাক',
        'Kids Clothing Bangladesh',
        'Kids Fashion Online',
        'Baby Clothing Bangladesh',
      ],
    },
    en: {
      title: 'Kids & Baby Clothing Online Bangladesh',
      description:
        'Shop comfortable winter sets, rompers, T-shirts & outfits for kids and babies online at Alpa Zone BD across Bangladesh.',
      keywords: [
        'Kids Clothing Bangladesh',
        'Kids Fashion Online',
        'Baby Clothing Bangladesh',
        'বাচ্চাদের পোশাক',
        'Alpa Zone BD',
      ],
    },
  },
  'fashion-accessories': {
    bn: {
      title: 'ফ্যাশন অ্যাক্সেসরিজ ও ঘড়ি (Fashion Accessories BD)',
      description:
        'Alpa Zone BD-তে ছেলে ও মেয়েদের স্টাইলিশ ঘড়ি, ব্যাগ ও ফ্যাশন অ্যাক্সেসরিজ কিনুন। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
      keywords: [
        'ফ্যাশন অ্যাক্সেসরিজ',
        'ঘড়ি',
        'Fashion Accessories Bangladesh',
        'Online Accessories Shop',
        'Watches Online Bangladesh',
      ],
    },
    en: {
      title: 'Fashion Accessories & Watches Online Bangladesh',
      description:
        'Shop stylish watches, bags and fashion accessories for men and women in Bangladesh at Alpa Zone BD with Cash on Delivery.',
      keywords: [
        'Fashion Accessories Bangladesh',
        "Men's Fashion Accessories",
        "Women's Fashion Accessories",
        'Watches Online Bangladesh',
        'ফ্যাশন অ্যাক্সেসরিজ',
      ],
    },
  },
};

/** Generate natural, non-stuffed bilingual SEO metadata for any category or sub-category. */
export function getCategorySeo(
  category: Category,
  parent: Category | undefined,
  locale: Locale,
): CategorySeo {
  const normalizedSlug = category.slug === 'babys' ? 'kids' : category.slug;
  const known = KNOWN_CATEGORY_SEO[normalizedSlug];
  if (known) return known[locale];

  const name = tr(category, 'name', locale);
  const parentName = parent ? tr(parent, 'name', locale) : '';
  const combined = `${category.slug} ${category.name_en} ${category.name_bn}`.toLowerCase();

  const extraKeywords: string[] = [];
  if (/hoodie|sweatshirt|হুডি|সোয়েটশার্ট|সোয়েটশার্ট/.test(combined)) {
    extraKeywords.push('Hoodie Bangladesh', "Men's Hoodie", 'হুডি', 'শীতের পোশাক');
  } else if (/shirt|polo|শার্ট|পোলো/.test(combined)) {
    extraKeywords.push("Men's Casual Shirt", 'Polo Shirt', 'ছেলেদের শার্ট', 'পোলো শার্ট');
  } else if (/pant|jean|cargo|trouser|প্যান্ট|জিন্স|কার্গো/.test(combined)) {
    extraKeywords.push("Men's Pants", 'Denim Jeans', 'Cargo Pants', 'ছেলেদের প্যান্ট');
  } else if (/watch|ঘড়ি|ঘড়ি/.test(combined)) {
    extraKeywords.push('Watches Online Bangladesh', 'Fashion Watch', 'হাতঘড়ি');
  }

  if (locale === 'bn') {
    const context = parentName ? `${parentName} — ` : '';
    return {
      title: `${context}${name} অনলাইন শপিং বাংলাদেশ`,
      description: `Alpa Zone BD-তে সেরা মানের ${name} কালেকশন দেখুন। সাশ্রয়ী দাম, সারা বাংলাদেশে হোম ডেলিভারি এবং ক্যাশ অন ডেলিভারি সুবিধা।`,
      keywords: [name, `${name} বাংলাদেশ`, 'Alpa Zone BD', 'অনলাইন শপিং বাংলাদেশ', ...extraKeywords],
    };
  }

  const context = parentName ? `${parentName} — ` : '';
  return {
    title: `${context}${name} Online in Bangladesh`,
    description: `Explore quality ${name} online at Alpa Zone BD. Affordable prices with Cash on Delivery, bKash, Nagad & nationwide delivery in Bangladesh.`,
    keywords: [name, `${name} Bangladesh`, 'Alpa Zone BD', 'Online Shopping Bangladesh', ...extraKeywords],
  };
}
