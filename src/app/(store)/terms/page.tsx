import type { Metadata } from 'next';
import Link from 'next/link';
import { getI18n } from '@/i18n/server';
import { formatPrice } from '@/lib/format';
import { site } from '@/config/site';
import { absoluteUrl, buildBreadcrumbSchema, serializeJsonLd } from '@/lib/seo';
import { DELIVERY_CHARGE } from '@/types/database';
import { InfoPage } from '@/components/store/info-page';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  const title =
    locale === 'bn'
      ? 'শর্তাবলি, ডেলিভারি ও কাস্টমার পলিসি'
      : 'Terms, Delivery & Customer Policy';
  const description =
    locale === 'bn'
      ? 'Alpa Zone BD-এর কাস্টমার পলিসি, ডেলিভারি তথ্য (ঢাকায় ৳৬০, বাইরে ৳১২০), অগ্রিম ডেলিভারি চার্জ, পণ্য দেখে ক্যাশ অন ডেলিভারি ও তথ্য সুরক্ষা নিয়ম।'
      : 'Alpa Zone BD Terms, Delivery & Customer Policy — Delivery charges (Dhaka ৳60, outside ৳120), advance delivery fee, inspect-before-pay Cash on Delivery & privacy rules.';

  return {
    title,
    description,
    keywords: [
      'Delivery Information',
      'Payment Information',
      'Cash on Delivery Bangladesh',
      'Terms & Conditions',
      'Privacy Policy',
      'ডেলিভারি তথ্য',
      'ক্যাশ অন ডেলিভারি',
      'Alpa Zone BD',
    ],
    alternates: { canonical: '/terms' },
    openGraph: {
      title: `${title} | ${t.brand}`,
      description,
      type: 'website',
      url: '/terms',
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

// NOTE FOR THE SHOP OWNER: this text is a starting draft. Please read it and
// change anything that does not match how your shop really works.
export default async function TermsPage() {
  const { locale, t } = await getI18n();
  const bn = locale === 'bn';
  const dhaka = formatPrice(DELIVERY_CHARGE.dhaka, locale);
  const outside = formatPrice(DELIVERY_CHARGE.outside, locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: bn ? 'শর্তাবলি, ডেলিভারি ও কাস্টমার পলিসি — Alpa Zone BD' : 'Terms, Delivery & Customer Policy — Alpa Zone BD',
        url: absoluteUrl('/terms'),
      },
      buildBreadcrumbSchema(
        [
          { name: t.nav.home, path: '/' },
          { name: t.footer.terms, path: '/terms' },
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
      <InfoPage title={t.footer.terms} homeLabel={t.nav.home}>
        <p>
          {bn
            ? 'Alpa Zone BD থেকে অর্ডার করলে আপনি নিচের কাস্টমার পলিসি ও শর্তগুলোতে সম্মত হচ্ছেন।'
            : 'By ordering from Alpa Zone BD you agree to the customer policy and terms below.'}
        </p>

        <section>
          <h2>{bn ? 'অর্ডার ও দাম' : 'Orders and prices'}</h2>
          <ul>
            <li>
              {bn
                ? 'সাইটে দেখানো দাম বাংলাদেশি টাকায় (৳)। দাম ও অফার যেকোনো সময় বদলাতে পারে; অর্ডার করার সময়ের দামই প্রযোজ্য।'
                : 'Prices are in Bangladeshi Taka (৳). Prices and offers may change; the price at the time of your order applies.'}
            </li>
            <li>
              {bn
                ? 'স্টক শেষ হয়ে গেলে বা তথ্য ভুল থাকলে আমরা অর্ডার বাতিল করে আপনাকে জানাব এবং অগ্রিম টাকা ফেরত দেব।'
                : 'If an item runs out of stock or the details are wrong, we may cancel the order, tell you, and refund any advance.'}
            </li>
            <li>
              {bn
                ? 'ছবির রং আলো ও স্ক্রিনের কারণে আসল প্রোডাক্টের সাথে সামান্য আলাদা দেখাতে পারে।'
                : 'Colours may look slightly different from the photos because of lighting and screens.'}
            </li>
          </ul>
        </section>

        <section>
          <h2>{bn ? 'ডেলিভারি, অগ্রিম চার্জ ও ক্যাশ অন ডেলিভারি পলিসি' : 'Delivery, advance charge & Cash on Delivery policy'}</h2>
          <ul>
            <li>
              {bn
                ? `ডেলিভারি চার্জ: ঢাকার ভিতরে ${dhaka}, ঢাকার বাইরে ${outside}। সারা বাংলাদেশে হোম ডেলিভারি দেওয়া হয়।`
                : `Delivery charge: ${dhaka} inside Dhaka, ${outside} outside Dhaka. We deliver nationwide across Bangladesh.`}
            </li>
            <li>
              {bn
                ? `পেমেন্ট করা যাবে বিকাশ, নগদ (${site.paymentNumber}) অথবা ক্যাশ অন ডেলিভারিতে। ক্যাশ অন ডেলিভারি অর্ডারের ক্ষেত্রে ডেলিভারি চার্জ আগে অগ্রিম পাঠাতে হবে।`
                : `You can pay with bKash, Nagad (${site.paymentNumber}) or Cash on Delivery. For Cash on Delivery orders, the delivery charge must be paid in advance.`}
            </li>
            <li>
              {bn
                ? 'কাস্টমার পার্সেল হাতে পেয়ে ডেলিভারিম্যানের সামনে প্রোডাক্ট দেখে ও যাচাই করে তারপর বাকি টাকা ক্যাশ অন ডেলিভারিতে পরিশোধ করতে পারবেন।'
                : 'Customers can open and inspect the product in front of the delivery person and then pay the remaining Cash on Delivery balance.'}
            </li>
            <li>
              {bn
                ? 'সঠিক নাম, ফোন নম্বর ও ঠিকানা দেওয়া ক্রেতার দায়িত্ব।'
                : 'Giving a correct name, phone number and address is the responsibility of the customer.'}
            </li>
          </ul>
        </section>

        <section>
          <h2>{bn ? 'রিটার্ন ও কাস্টমার সহায়তা' : 'Returns & customer support'}</h2>
          <p>
            {bn ? 'রিটার্ন, এক্সচেঞ্জ ও রিফান্ড বিস্তারিত দেখুন: ' : 'See full details for returns, exchanges & refunds: '}
            <Link href="/return-policy" className="font-semibold text-brand hover:underline">
              {t.footer.returnPolicy}
            </Link>
            {' · '}
            <Link href="/track-order" className="font-semibold text-brand hover:underline">
              {t.nav.track}
            </Link>
            {' · '}
            <Link href="/contact" className="font-semibold text-brand hover:underline">
              {t.footer.contactUs}
            </Link>
          </p>
        </section>

        <section>
          <h2>{bn ? 'আপনার তথ্য (গোপনীয়তা)' : 'Your information (Privacy)'}</h2>
          <p>
            {bn
              ? 'আপনার নাম, ফোন নম্বর ও ঠিকানা শুধু অর্ডার প্রসেস, কাস্টমার সাপোর্ট ও ডেলিভারির কাজে ব্যবহার করা হয় এবং তৃতীয় পক্ষের কাছে বিক্রি বা শেয়ার করা হয় না।'
              : 'Your name, phone number and address are used only to process, support and deliver your order and are never sold or shared with third parties.'}
          </p>
        </section>
      </InfoPage>
    </>
  );
}
