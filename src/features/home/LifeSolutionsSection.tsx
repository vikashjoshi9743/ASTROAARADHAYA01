import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/src/components/common/Button';
import { Container } from '@/src/components/common/Container';
import { EditorialServiceTierCard } from '@/src/components/common/EditorialServiceTierCard';
import { MotionReveal, StaggerGrid, StaggerItem } from '@/src/components/common/MotionPrimitives';
import { SacredRangoliSvg } from '@/src/components/common/SacredRangoliSvg';
import { SectionHeading } from '@/src/components/common/SectionHeading';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useServiceCatalog } from '@/src/contexts/ServiceCatalogContext';
import { localizePath, ROUTES } from '@/src/lib/routes';
import { getServiceCategoryIcon } from '@/src/lib/serviceIcons';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

export function LifeSolutionsSection() {
  const { language, t } = useLanguage();
  const { categories, totalSubServices } = useServiceCatalog();
  const isHi = language === 'hi';

  return (
    <section
      id="life-solutions"
      aria-labelledby="life-solutions-heading"
      className="relative overflow-hidden py-5 sm:py-7 lg:py-8 bg-[#F7EFE1] border-b border-[#C89535]/25"
    >
      {/* Symmetrical Sacred Gold Rangoli Accents on Both Sides */}
      <div
        aria-hidden="true"
        className="aa-rangoli-spin pointer-events-none absolute -left-24 top-16 w-56 h-56 sm:w-64 sm:h-64 text-[#C89535] opacity-25"
      >
        <SacredRangoliSvg className="w-full h-full" />
      </div>
      <div
        aria-hidden="true"
        className="aa-rangoli-spin-reverse pointer-events-none absolute -right-24 top-16 w-56 h-56 sm:w-64 sm:h-64 text-[#C89535] opacity-25"
      >
        <SacredRangoliSvg className="w-full h-full" />
      </div>

      <Container className="relative z-10 space-y-10">
        <MotionReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div id="life-solutions-heading">
            <SectionHeading
              sanskritLabel={
                isHi ? 'गोपनीय मार्गदर्शन · महिलाओं के लिए समर्पित' : undefined
              }
              kicker={
                isHi
                  ? 'महिलाओं हेतु गोपनीय मार्गदर्शन'
                  : 'PRIVATE VEDIC GUIDANCE FOR WOMEN'
              }
              title={
                isHi
                  ? 'प्रेम, विवाह, परिवार और करियर की मुख्य सेवाएँ'
                  : 'Main Readings for What Your Heart Needs'
              }
              subtitle={
                isHi
                  ? 'सीधे WhatsApp पर पूछें या अपनी विषय से जुड़ी बाकी सभी सेवाएँ देखने के लिए नीचे क्लिक करें।'
                  : `Start calmly on WhatsApp or open any category below—all ${totalSubServices} readings, Vastu & Muhurta are one tap away.`
              }
            />
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1B6B46] shrink-0">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className={isHi ? 'font-hindi' : ''}>
              {isHi
                ? '100% गोपनीय · भय-मुक्त परामर्श'
                : '100% Private · Zero Fear Tactics'}
            </span>
          </div>
        </MotionReveal>

        {/* Balanced 3x2 Grid — 6 Main Categories (compact title + photo + CTA on mobile) */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 items-stretch">
          {categories.slice(0, 6).map((category) => ({
            id: category.id,
            title: t(category.title),
            imageSrc: category.photo,
            imageAlt: t(category.photoAlt),
            tagline: t(category.tagline),
            description: t(category.description),
            idealFor: t(category.idealFor),
            countBadge: isHi
              ? `${category.services.length} परामर्श`
              : `${category.services.length} Readings`,
            listLabel: isHi ? 'मुख्य शामिल परामर्श' : 'Popular readings inside',
            bulletItems: category.services.map((sub) => ({
              label: t(sub.title),
              meta: t(sub.chartFocus),
            })),
            collapseToggleLabel: isHi
              ? `+ ${category.services.length} विशेष परामर्श शामिल`
              : `+ ${category.services.length} readings inside`,
            footerNote: undefined,
            exploreTo: `${ROUTES.services}?category=${category.id}`,
            exploreLabel: isHi ? 'सभी देखें' : 'Explore All',
            waMessage: isHi
              ? `नमस्ते आराध्या जी, मुझे "${t(category.title)}" से जुड़ा गोपनीय परामर्श लेना है।`
              : `Namaste Aaradhya Ji, I would like private guidance on ${category.title.en}.`,
          })).map((card) => {
            const waUrl = buildWhatsAppUrl(card.waMessage);

            return (
              <StaggerItem key={card.id} className="h-full">
                <EditorialServiceTierCard
                  title={card.title}
                  icon={getServiceCategoryIcon(card.id)}
                  imageSrc={card.imageSrc}
                  imageAlt={card.imageAlt}
                  highlightLabel={card.tagline}
                  description={card.description}
                  idealFor={card.idealFor}
                  privacyLabel={isHi ? '100% गोपनीय' : '100% Private'}
                  countBadge={card.countBadge}
                  listLabel={card.listLabel}
                  bullets={card.bulletItems.map((b) => b.label)}
                  bulletItems={card.bulletItems}
                  hideList
                  compactMobile
                  footerNote={card.footerNote}
                  isHindi={isHi}
                  className="h-full"
                  actions={
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        to={localizePath(card.exploreTo, language)}
                        className={`inline-flex items-center justify-center gap-1 min-h-[42px] px-3 py-2 rounded-full border text-xs font-semibold transition-colors duration-300 whitespace-nowrap bg-[#FFFDF9] border-[#8F7448] text-[#241937] group-hover:bg-[#FCF7ED] group-hover:border-[#E6C272] group-hover:text-[#241937] group-focus-within:bg-[#FCF7ED] group-focus-within:border-[#E6C272] group-focus-within:text-[#241937] hover:!bg-[#E6C272] hover:!border-[#E6C272] hover:!text-[#241937] ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        <span>{card.exploreLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </Link>

                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isHi ? 'WhatsApp' : 'WhatsApp'}</span>
                      </a>
                    </div>
                  }
                />
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Full Catalog CTA */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            to={localizePath(ROUTES.services, language)}
            variant="primary"
            size="lg"
            className="group px-4 sm:px-7"
          >
            <span>
              {isHi
                ? `बाकी सभी सेवाएँ व ${totalSubServices} परामर्श देखें`
                : `View All ${categories.length} Categories & ${totalSubServices} Readings`}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
          </Button>
          <Button to={localizePath(ROUTES.panchang, language)} variant="secondary" size="lg">
            <span>{isHi ? 'शुभ मुहूर्त व पंचांग' : 'Muhurta & Panchang'}</span>
          </Button>
        </div>
      </Container>
    </section>
  );
}
