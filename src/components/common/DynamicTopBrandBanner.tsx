import { Link } from 'react-router-dom';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useSiteBanners } from '@/src/contexts/SiteBannersContext';
import type { TopBannerPageKey } from '@/src/data/siteBannersDefault';
import { localizePath } from '@/src/lib/routes';

interface DynamicTopBrandBannerProps {
  pageKey: TopBannerPageKey;
}

export function DynamicTopBrandBanner({ pageKey }: DynamicTopBrandBannerProps) {
  const { language, t } = useLanguage();
  const { getPageBanner } = useSiteBanners();

  const banner = getPageBanner(pageKey);
  if (!banner) return null;

  const target = (banner.linkTarget || '').trim();
  const isAnchor = target.startsWith('#');
  const isExternal = /^https:\/\//i.test(target);
  const isInternal = target.startsWith('/') && !target.startsWith('//');

  const image = (
    <img
      src={banner.imageUrl}
      alt={t(banner.alt)}
      width={1600}
      height={600}
      decoding="async"
      fetchPriority="high"
      className="block w-full h-auto aspect-[8/3] object-cover select-none transition-transform duration-500 ease-out group-hover:scale-[1.01]"
    />
  );

  const focusClass =
    'group block relative w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C89535]';

  return (
    <section
      data-top-banner={pageKey}
      aria-label={t(banner.ariaLabel)}
      className="relative w-full overflow-hidden border-b border-[#C89535]/25 bg-gradient-to-r from-[#FBF4E4] via-[#F2E9F7] to-[#EDE0C9]"
    >
      {isAnchor ? (
        <button
          type="button"
          onClick={() => {
            const id = target.slice(1);
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label={t(banner.linkAriaLabel)}
          className={`${focusClass} cursor-pointer`}
        >
          {image}
        </button>
      ) : isExternal ? (
        <a
          href={target}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(banner.linkAriaLabel)}
          className={focusClass}
        >
          {image}
        </a>
      ) : isInternal ? (
        <Link
          to={localizePath(target, language)}
          aria-label={t(banner.linkAriaLabel)}
          className={focusClass}
        >
          {image}
        </Link>
      ) : (
        <div className="block relative w-full">{image}</div>
      )}
    </section>
  );
}
