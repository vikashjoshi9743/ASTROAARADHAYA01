import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StructuredData } from '@/src/components/common/StructuredData';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { localizePath } from '@/src/lib/routes';
import { toAbsoluteUrl } from '@/src/lib/siteConfig';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

/** Deterministic Unicode-safe ASCII hash for JSON-LD <script> IDs. */
function hashSchemaKey(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

/**
 * Accessible breadcrumb navigation paired with Schema.org BreadcrumbList JSON-LD.
 */
export function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  const { language } = useLanguage();

  if (items.length === 0) return null;

  const localizedItems = items.map((item) => ({
    ...item,
    localizedTo: item.to ? localizePath(item.to, language) : undefined,
  }));

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: localizedItems.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.localizedTo ? { item: toAbsoluteUrl(item.localizedTo) } : {}),
    })),
  };

  const schemaId = `bc-${hashSchemaKey(
    localizedItems.map((i) => `${i.label}|${i.localizedTo ?? ''}`).join('>')
  )}`;

  return (
    <>
      <StructuredData id={schemaId} data={breadcrumbSchema} />
      <nav
        aria-label="Breadcrumb"
        className={`flex flex-wrap items-center gap-1 -my-2 text-xs text-[#6E6178] ${className}`}
      >
        {localizedItems.map((item, idx) => {
          const isLast = idx === localizedItems.length - 1;
          return (
            <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1">
              {idx > 0 && (
                <ChevronRight className="w-3 h-3 text-[#C89535] shrink-0" aria-hidden="true" />
              )}
              {item.localizedTo && !isLast ? (
                <Link
                  to={item.localizedTo}
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-1.5 -mx-1.5 py-2 hover:text-[#7B5613] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="inline-flex items-center min-h-[44px] text-[#241937] font-medium truncate max-w-[220px] sm:max-w-[340px]"
                >
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
    </>
  );
}
