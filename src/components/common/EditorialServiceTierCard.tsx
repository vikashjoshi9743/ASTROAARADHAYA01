import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Lock, Sparkles, UserCheck, type LucideIcon } from 'lucide-react';

export interface EditorialServiceBulletItem {
  label: string;
  meta?: string;
}

interface EditorialServiceTierCardProps {
  title: string;
  icon?: LucideIcon;
  imageSrc: string;
  imageAlt: string;
  highlightLabel: string;
  description?: string;
  idealFor?: string;
  countBadge?: string;
  privacyLabel?: string;
  listLabel?: string;
  bullets: readonly string[];
  bulletItems?: readonly EditorialServiceBulletItem[];
  featured?: boolean;
  wide?: boolean;
  isHindi?: boolean;
  footerNote?: string;
  /** When true, hides the entire readings list panel (keeps cards compact) */
  hideList?: boolean;
  /** When true, keeps mobile view super compact (title + photo + actions only) */
  compactMobile?: boolean;
  /** When true, keeps the readings list collapsed by default inside a clickable toggle */
  collapsibleList?: boolean;
  /** Label shown on the collapse/expand toggle button */
  collapseToggleLabel?: string;
  actions: ReactNode;
  className?: string;
}

/**
 * Shared rounded editorial category/service card:
 * - Warm cream surface (#FBF6F0) with sand border and subtle elevation
 * - Featured cards feature the muted sage-olive header band (#7C8460)
 * - Optional rich data props (countBadge, description, listLabel, bulletItems with chart focus,
 *   idealFor, and wide horizontal desktop layout) stay fully backward-compatible.
 */
export function EditorialServiceTierCard({
  title,
  icon: ServiceIcon,
  imageSrc,
  imageAlt,
  highlightLabel,
  description,
  idealFor,
  countBadge,
  privacyLabel,
  listLabel,
  bullets,
  bulletItems,
  featured = false,
  wide = false,
  isHindi = false,
  footerNote,
  hideList = false,
  compactMobile = false,
  collapsibleList = false,
  collapseToggleLabel,
  actions,
  className = '',
}: EditorialServiceTierCardProps) {
  const [imgError, setImgError] = useState(false);
  const [listExpanded, setListExpanded] = useState(false);
  const listRegionId = useId();
  const BadgeIcon = ServiceIcon ?? Sparkles;

  const normalizedBullets: readonly EditorialServiceBulletItem[] =
    bulletItems ?? bullets.map((label) => ({ label }));

  const hasRichContent = Boolean(description || idealFor || listLabel || bulletItems);

  const imageFrame = (
    <div
      className={`relative w-full overflow-hidden rounded-[14px] bg-[#EDE1D7] border border-white/70 shadow-[0_8px_20px_-12px_rgba(45,30,22,0.28)] ${
        wide ? 'aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[250px]' : 'aspect-[16/10]'
      }`}
    >
      {!imgError ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          width={1200}
          height={896}
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs font-medium text-[#4E3629]">
          {title}
        </div>
      )}

      {privacyLabel && (
        <span
          className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#241937]/85 backdrop-blur-sm px-2.5 py-1 text-[10.5px] font-semibold text-[#FCF7ED] shadow-sm ${
            isHindi ? 'font-hindi' : ''
          }`}
        >
          <Lock className="w-2.5 h-2.5 text-[#E6C272] shrink-0" aria-hidden="true" />
          <span>{privacyLabel}</span>
        </span>
      )}

      {countBadge && (
        <span
          className={`absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm transition-colors duration-300 ${
            featured
              ? 'bg-[#241937] text-[#FCF7ED]'
              : 'bg-[#FFFDF9]/95 text-[#241937] border border-[#8F7448] group-hover:bg-[#241937] group-hover:text-[#FCF7ED] group-hover:border-[#241937] group-focus-within:bg-[#241937] group-focus-within:text-[#FCF7ED] group-focus-within:border-[#241937]'
          } ${isHindi ? 'font-hindi' : ''}`}
        >
          <BadgeIcon
            className={`w-3 h-3 shrink-0 transition-colors duration-300 ${
              featured
                ? 'text-[#E6C272]'
                : 'text-[#4B2E8A] group-hover:text-[#E6C272] group-focus-within:text-[#E6C272]'
            }`}
            aria-hidden="true"
          />
          <span>{countBadge}</span>
        </span>
      )}
    </div>
  );

  const listPanel = hideList ? null : (
    <div
      className={
        hasRichContent
          ? `w-full rounded-2xl border ${
              collapsibleList && !listExpanded ? 'p-1.5 sm:p-2' : 'p-3.5 sm:p-4'
            } transition-colors duration-300 ${
              featured
                ? 'bg-[#FFFDF9]/95 border-[#4B2E8A]/25'
                : 'bg-[#FFFDF9]/90 border-[#C89535]/28 group-hover:bg-[#FFFDF9]/95 group-hover:border-[#4B2E8A]/35 group-focus-within:border-[#4B2E8A]/35'
            }`
          : 'mt-3.5 w-full max-w-[296px]'
      }
    >
      {collapsibleList ? (
        <>
          <button
            type="button"
            aria-expanded={listExpanded}
            aria-controls={listRegionId}
            onClick={() => setListExpanded((prev) => !prev)}
            className={`w-full flex items-center justify-between gap-2 min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors duration-200 cursor-pointer ${
              featured
                ? 'text-[#4B2E8A] hover:bg-[#F4EEF9]'
                : 'text-[#7B5613] hover:bg-[#F5ECDA] group-hover:text-[#4B2E8A] group-focus-within:text-[#4B2E8A]'
            } ${isHindi ? 'font-hindi' : ''}`}
          >
            <span>{collapseToggleLabel ?? footerNote ?? listLabel}</span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                listExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {listExpanded && (
            <div id={listRegionId} className="mt-2.5 pt-2.5 border-t border-[#C89535]/25 px-1.5">
              {listLabel && (
                <p
                  className={`mb-2.5 text-[10.5px] font-semibold transition-colors duration-300 ${
                    featured
                      ? 'text-[#4B2E8A]'
                      : 'text-[#7B5613] group-hover:text-[#4B2E8A] group-focus-within:text-[#4B2E8A]'
                  } ${isHindi ? 'font-hindi' : 'uppercase tracking-[0.1em]'}`}
                >
                  {listLabel}
                </p>
              )}

              <ul
                className={`text-[13px] text-[#433A4B] leading-[1.45] ${
                  wide ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5' : 'space-y-2'
                } ${isHindi ? 'font-hindi' : ''}`}
              >
                {normalizedBullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300 ${
                        featured
                          ? 'bg-[#4B2E8A]'
                          : 'bg-[#C89535] group-hover:bg-[#4B2E8A] group-focus-within:bg-[#4B2E8A]'
                      }`}
                    />
                    <div className="min-w-0">
                      <span className="font-medium text-[#2E2236]">{item.label}</span>
                      {item.meta && (
                        <span className="block text-[11px] font-normal text-[#7B6559] mt-0.5 leading-snug">
                          {item.meta}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <>
          {listLabel && (
            <p
              className={`mb-2.5 text-[10.5px] font-semibold transition-colors duration-300 ${
                featured
                  ? 'text-[#4B2E8A]'
                  : 'text-[#7B5613] group-hover:text-[#4B2E8A] group-focus-within:text-[#4B2E8A]'
              } ${isHindi ? 'font-hindi' : 'uppercase tracking-[0.1em]'}`}
            >
              {listLabel}
            </p>
          )}

          <ul
            className={`text-[13px] text-[#433A4B] leading-[1.45] ${
              wide ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5' : 'space-y-2'
            } ${isHindi ? 'font-hindi' : ''}`}
          >
            {normalizedBullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 min-w-0">
                <span
                  aria-hidden="true"
                  className={`mt-[7px] w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300 ${
                    featured
                      ? 'bg-[#4B2E8A]'
                      : 'bg-[#C89535] group-hover:bg-[#4B2E8A] group-focus-within:bg-[#4B2E8A]'
                  }`}
                />
                <div className="min-w-0">
                  <span className="font-medium text-[#2E2236]">{item.label}</span>
                  {item.meta && (
                    <span className="block text-[11px] font-normal text-[#7B6559] mt-0.5 leading-snug">
                      {item.meta}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {footerNote && (
            <p
              className={`mt-3 pt-2.5 border-t border-[#C89535]/25 text-xs font-semibold transition-colors duration-300 ${
                featured
                  ? 'text-[#4B2E8A]'
                  : 'text-[#7B5613] group-hover:text-[#4B2E8A] group-focus-within:text-[#4B2E8A]'
              } ${wide ? 'text-left' : 'text-center'} ${isHindi ? 'font-hindi' : ''}`}
            >
              {footerNote}
            </p>
          )}
        </>
      )}
    </div>
  );

  if (wide) {
    return (
      <article
        className={`group relative rounded-[26px] border overflow-hidden transition-all duration-300 hover:-translate-y-1 focus-within:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(36,25,55,0.34)] focus-within:shadow-[0_22px_44px_-20px_rgba(36,25,55,0.34)] ${
          featured
            ? 'bg-[#FFFDF9] border-[#4B2E8A]/45 shadow-[0_18px_38px_-24px_rgba(36,25,55,0.26)]'
            : 'bg-[#FFFDF9] border-[#C89535]/30 shadow-[0_12px_28px_-22px_rgba(36,25,55,0.18)] hover:border-[#4B2E8A]/65 focus-within:border-[#4B2E8A]/65'
        } ${className}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div
            className={`lg:col-span-5 p-4 sm:p-5 flex flex-col transition-colors duration-300 ${
              featured
                ? 'bg-[#241937]'
                : 'bg-[#F5ECDA] group-hover:bg-[#241937] group-focus-within:bg-[#241937]'
            }`}
          >
            <h3
              className={`mb-3 flex items-center justify-center lg:justify-start gap-2 leading-[1.2] transition-colors duration-300 ${
                featured
                  ? 'text-[#FCF7ED]'
                  : 'text-[#4E3629] group-hover:text-[#FCF7ED] group-focus-within:text-[#FCF7ED]'
              } ${
                isHindi
                  ? 'font-hindi text-[19px] sm:text-[21px] font-semibold'
                  : 'font-editorial uppercase tracking-[0.04em] text-[18px] sm:text-[20px] font-semibold'
              }`}
            >
              {ServiceIcon && (
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                    featured
                      ? 'bg-[#FCF7ED]/18 border-[#FCF7ED]/35 text-[#FCF7ED]'
                      : 'bg-[#F4EEF9] border-[#4B2E8A]/20 text-[#4B2E8A] group-hover:bg-[#FCF7ED]/18 group-hover:border-[#FCF7ED]/35 group-hover:text-[#FCF7ED] group-focus-within:bg-[#FCF7ED]/18 group-focus-within:border-[#FCF7ED]/35 group-focus-within:text-[#FCF7ED]'
                  }`}
                >
                  <ServiceIcon className="w-4 h-4" />
                </span>
              )}
              <span>{title}</span>
            </h3>
            <div className="flex-1">{imageFrame}</div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div>
                <p
                  className={`text-[#241937] leading-snug ${
                    isHindi
                      ? 'font-hindi text-[18px] sm:text-[20px] font-semibold'
                      : 'font-editorial text-[20px] sm:text-[22px] font-semibold tracking-[-0.01em]'
                  }`}
                >
                  {highlightLabel}
                </p>
                {description && (
                  <p
                    className={`mt-1.5 text-[13.5px] text-[#5B473C] leading-[1.6] ${
                      isHindi ? 'font-hindi' : ''
                    }`}
                  >
                    {description}
                  </p>
                )}
              </div>

              {listPanel}

              {idealFor && (
                <p
                  className={`inline-flex items-start gap-2 text-[12px] text-[#5B473C] leading-snug ${
                    isHindi ? 'font-hindi' : ''
                  }`}
                >
                  <UserCheck
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      featured ? 'text-[#4B2E8A]' : 'text-[#7B5613]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-[#2E2236]">
                      {isHindi ? 'उपयुक्त: ' : 'Ideal for: '}
                    </strong>
                    {idealFor}
                  </span>
                </p>
              )}
            </div>

            <div className="max-w-md pt-1">{actions}</div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group relative rounded-[26px] border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 focus-within:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(36,25,55,0.34)] focus-within:shadow-[0_22px_44px_-20px_rgba(36,25,55,0.34)] ${
        featured
          ? 'bg-[#FFFDF9] border-[#4B2E8A]/45 shadow-[0_18px_38px_-24px_rgba(36,25,55,0.26)]'
          : 'bg-[#FFFDF9] border-[#C89535]/30 shadow-[0_12px_28px_-22px_rgba(36,25,55,0.18)] hover:border-[#4B2E8A]/65 focus-within:border-[#4B2E8A]/65'
      } ${className}`}
    >
      <div className="flex flex-col flex-1">
        {/* Top Header Band + Overlapping Rounded Inner Photo */}
        <div className="relative">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[118px] sm:h-[126px] bg-gradient-to-br from-[#241937] via-[#31214F] to-[#4B2E8A] transition-opacity duration-300 ${
              featured
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            }`}
          />

          <div className="relative z-10 px-4 pt-4 pb-1 sm:px-5 sm:pt-5">
            <h3
              className={`text-center leading-[1.18] min-h-[42px] flex items-center justify-center gap-2 transition-colors duration-300 ${
                featured
                  ? 'text-[#FCF7ED]'
                  : 'text-[#4E3629] group-hover:text-[#FCF7ED] group-focus-within:text-[#FCF7ED]'
              } ${
                isHindi
                  ? 'font-hindi text-[18px] sm:text-[19px] font-semibold'
                  : 'font-editorial uppercase tracking-[0.04em] text-[17px] sm:text-[18px] font-semibold'
              }`}
            >
              {ServiceIcon && (
                <span
                  aria-hidden="true"
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                    featured
                      ? 'bg-[#FCF7ED]/18 border-[#FCF7ED]/35 text-[#FCF7ED]'
                      : 'bg-[#F4EEF9] border-[#4B2E8A]/20 text-[#4B2E8A] group-hover:bg-[#FCF7ED]/18 group-hover:border-[#FCF7ED]/35 group-hover:text-[#FCF7ED] group-focus-within:bg-[#FCF7ED]/18 group-focus-within:border-[#FCF7ED]/35 group-focus-within:text-[#FCF7ED]'
                  }`}
                >
                  <ServiceIcon className="w-3.5 h-3.5" />
                </span>
              )}
              <span>{title}</span>
            </h3>

            <div className="mt-3">{imageFrame}</div>
          </div>
        </div>

        {/* Rich Editorial Body */}
        <div
          className={`${
            compactMobile
              ? 'hidden sm:flex px-5 pt-4 pb-3 sm:px-6 flex-1 flex-col gap-3.5'
              : 'px-5 pt-4 pb-3 sm:px-6 flex-1 flex flex-col gap-3.5'
          } ${hasRichContent ? 'items-stretch' : 'items-center'}`}
        >
          <div className={hasRichContent ? 'text-left' : 'text-center'}>
            <p
              className={`text-[#241937] leading-snug ${
                isHindi
                  ? hasRichContent
                    ? 'font-hindi text-[16px] sm:text-[17px] font-semibold'
                    : 'font-hindi text-[19px] sm:text-[21px] font-semibold'
                  : hasRichContent
                    ? 'font-editorial text-[17.5px] sm:text-[18.5px] font-semibold tracking-[-0.01em]'
                    : 'font-editorial text-[21px] sm:text-[23px] font-semibold tracking-[-0.01em]'
              }`}
            >
              {highlightLabel}
            </p>

            {description && (
              <p
                className={`mt-1.5 text-[12.5px] sm:text-[13px] text-[#5B473C] leading-[1.56] ${
                  isHindi ? 'font-hindi' : ''
                }`}
              >
                {description}
              </p>
            )}
          </div>

          {listPanel}

          {idealFor && (
            <p
              className={`mt-auto inline-flex items-start gap-2 text-[11.5px] text-[#5B473C] leading-snug pt-0.5 ${
                isHindi ? 'font-hindi' : ''
              }`}
            >
              <UserCheck
                className={`w-3.5 h-3.5 mt-0.5 shrink-0 transition-colors duration-300 ${
                  featured
                    ? 'text-[#4B2E8A]'
                    : 'text-[#7B5613] group-hover:text-[#4B2E8A] group-focus-within:text-[#4B2E8A]'
                }`}
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold text-[#2E2236]">
                  {isHindi ? 'उपयुक्त: ' : 'Ideal for: '}
                </strong>
                {idealFor}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Bottom Action Footer (mirrors the top royal-plum/purple band) */}
      <div
        className={`relative mt-2 border-t border-[#C89535]/20 transition-colors duration-300 group-hover:border-[#E6C272]/35 group-focus-within:border-[#E6C272]/35 ${
          compactMobile ? 'px-4 py-3 sm:px-6 sm:py-5' : 'px-5 py-4 sm:px-6 sm:py-5'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#241937] via-[#31214F] to-[#4B2E8A] transition-opacity duration-300 ${
            featured
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
          }`}
        />
        <div className="relative z-10">{actions}</div>
      </div>
    </article>
  );
}
