import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { categoryPath } from '@/lib/category-url';
import { absoluteUrl, getSiteUrl } from '@/lib/seo';

export const revalidate = 3600;

// /sitemap.xml — built from the database, so new categories and products appear automatically.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/custom-jersey`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/track-order`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/return-policy`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) return staticRoutes;

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [categoriesRes, productsRes] = await Promise.all([
      supabase.from('categories').select('slug, updated_at, image_url').eq('is_active', true),
      supabase
        .from('products')
        .select('slug, updated_at, product_images(url, is_primary, sort_order)')
        .eq('is_active', true),
    ]);

    type CategoryRow = { slug: string; updated_at: string; image_url: string | null };
    type ProductRow = {
      slug: string;
      updated_at: string;
      product_images: { url: string; is_primary: boolean; sort_order: number }[] | null;
    };

    const seenCategoryUrls = new Set<string>();
    const categoryRoutes: MetadataRoute.Sitemap = [];
    for (const row of (categoriesRes.data as CategoryRow[] | null) ?? []) {
      const url = `${siteUrl}${categoryPath(row.slug)}`;
      if (seenCategoryUrls.has(url)) continue;
      seenCategoryUrls.add(url);
      categoryRoutes.push({
        url,
        lastModified: row.updated_at,
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(row.image_url && !row.image_url.startsWith('/seed/')
          ? { images: [absoluteUrl(row.image_url)] }
          : {}),
      });
    }

    const productRoutes: MetadataRoute.Sitemap = ((productsRes.data as ProductRow[] | null) ?? []).map(
      (row) => {
        const images = [...(row.product_images ?? [])]
          .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
          .map((img) => img.url)
          .filter((url) => Boolean(url) && !url.startsWith('/seed/'))
          .map((url) => absoluteUrl(url));

        return {
          url: `${siteUrl}/products/${row.slug}`,
          lastModified: row.updated_at,
          changeFrequency: 'weekly',
          priority: 0.8,
          ...(images.length > 0 ? { images } : {}),
        };
      },
    );

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
