/**
 * Idempotent migration script: imports existing static website content from src/data/
 * into Neon PostgreSQL without overwriting any existing records.
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." npx tsx scripts/migrate-content-to-neon.ts
 */
import { Pool } from '@neondatabase/serverless';
import { MAIN_SERVICE_CATEGORIES } from '../src/data/serviceCategoriesData';
import { DEFAULT_SITE_BANNERS } from '../src/data/siteBannersDefault';
import {
  DEFAULT_GUIDES,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_FAQS,
  DEFAULT_SITE_SETTINGS,
} from '../src/data/siteContentDefaults';

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  console.error('Error: DATABASE_URL environment variable is required.');
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

async function main() {
  console.log('Starting idempotent content migration to Neon PostgreSQL...');

  // 1. Service Categories & Services
  let catInserted = 0;
  let svcInserted = 0;
  for (let cIdx = 0; cIdx < MAIN_SERVICE_CATEGORIES.length; cIdx++) {
    const cat = MAIN_SERVICE_CATEGORIES[cIdx];
    const catRes = await pool.query(
      `INSERT INTO service_categories (
        id, title, short_tab, tagline, description, photo, photo_alt,
        ideal_for, booking_service_id, sort_order, is_active
      ) VALUES ($1, $2::jsonb, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7::jsonb, $8::jsonb, $9, $10, TRUE)
      ON CONFLICT (id) DO NOTHING`,
      [
        cat.id,
        JSON.stringify(cat.title),
        JSON.stringify(cat.shortTab),
        JSON.stringify(cat.tagline),
        JSON.stringify(cat.description),
        cat.photo || '',
        JSON.stringify(cat.photoAlt),
        JSON.stringify(cat.idealFor),
        cat.bookingServiceId || '',
        cIdx,
      ]
    );
    catInserted += catRes.rowCount ?? 0;

    for (let sIdx = 0; sIdx < cat.services.length; sIdx++) {
      const svc = cat.services[sIdx];
      const svcRes = await pool.query(
        `INSERT INTO services (
          id, category_id, title, summary, chart_focus, photo,
          booking_service_id, sort_order, is_active
        ) VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7, $8, TRUE)
        ON CONFLICT (id) DO NOTHING`,
        [
          svc.id,
          cat.id,
          JSON.stringify(svc.title),
          JSON.stringify(svc.summary),
          JSON.stringify(svc.chartFocus),
          svc.photo || '',
          svc.bookingServiceId || '',
          sIdx,
        ]
      );
      svcInserted += svcRes.rowCount ?? 0;
    }
  }
  console.log(`- service_categories: ${catInserted} inserted`);
  console.log(`- services: ${svcInserted} inserted`);

  // 2. Site Banners
  let bannerInserted = 0;
  const bannerEntries: Array<[string, unknown]> = [
    ['homeHero', DEFAULT_SITE_BANNERS.homeHero],
    ['announcementStrip', DEFAULT_SITE_BANNERS.announcementStrip],
    ['pageBanners', DEFAULT_SITE_BANNERS.pageBanners],
    ['homeSlides', DEFAULT_SITE_BANNERS.homeSlides],
  ];
  for (const [key, payload] of bannerEntries) {
    const res = await pool.query(
      `INSERT INTO site_banners (key, payload) VALUES ($1, $2::jsonb) ON CONFLICT (key) DO NOTHING`,
      [key, JSON.stringify(payload)]
    );
    bannerInserted += res.rowCount ?? 0;
  }
  console.log(`- site_banners: ${bannerInserted} inserted`);

  // 3. Site Settings (only if missing)
  const settingsRes = await pool.query(
    `INSERT INTO site_settings (id, payload) VALUES ('default', $1::jsonb) ON CONFLICT (id) DO NOTHING`,
    [JSON.stringify(DEFAULT_SITE_SETTINGS)]
  );
  console.log(`- site_settings: ${settingsRes.rowCount ?? 0} inserted (existing preserved)`);

  // 4. Reviews
  let revInserted = 0;
  for (const rev of DEFAULT_REVIEWS) {
    const res = await pool.query(
      `INSERT INTO reviews (id, name, city, country, language, rating, topic, comment, is_approved)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO NOTHING`,
      [
        rev.id,
        rev.name,
        rev.city || '',
        rev.country || '',
        rev.language || 'en',
        rev.rating ?? 5,
        rev.topic || '',
        rev.comment,
        true,
      ]
    );
    revInserted += res.rowCount ?? 0;
  }
  console.log(`- reviews: ${revInserted} inserted`);

  // 5. FAQs
  let faqInserted = 0;
  for (let i = 0; i < DEFAULT_SITE_FAQS.serviceFaqs.length; i++) {
    const f = DEFAULT_SITE_FAQS.serviceFaqs[i];
    const res = await pool.query(
      `INSERT INTO faqs (id, faq_type, category, question, answer, sort_order, is_published)
       VALUES ($1, 'service', 'services', $2::jsonb, $3::jsonb, $4, $5)
       ON CONFLICT (id) DO NOTHING`,
      [f.id, JSON.stringify(f.question), JSON.stringify(f.answer), i, true]
    );
    faqInserted += res.rowCount ?? 0;
  }
  for (let i = 0; i < DEFAULT_SITE_FAQS.categorizedFaqs.length; i++) {
    const f = DEFAULT_SITE_FAQS.categorizedFaqs[i];
    const res = await pool.query(
      `INSERT INTO faqs (id, faq_type, category, question, answer, sort_order, is_published)
       VALUES ($1, 'categorized', $2, $3::jsonb, $4::jsonb, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [f.id, f.category || 'general', JSON.stringify(f.question), JSON.stringify(f.answer), i, true]
    );
    faqInserted += res.rowCount ?? 0;
  }
  console.log(`- faqs: ${faqInserted} inserted`);

  // 6. Guides
  let guideInserted = 0;
  for (const g of DEFAULT_GUIDES) {
    const res = await pool.query(
      `INSERT INTO guides (id, slug, title, summary, content, image_url, is_published)
       VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [
        g.slug,
        g.slug,
        JSON.stringify(g.title),
        JSON.stringify(g.summary),
        JSON.stringify(g.sections ?? []),
        '',
        g.is_published !== false,
      ]
    );
    guideInserted += res.rowCount ?? 0;
  }
  console.log(`- guides: ${guideInserted} inserted`);

  console.log('Migration complete!');
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
