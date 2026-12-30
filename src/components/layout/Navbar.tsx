import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Menu,
  MessageCircle,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/common/BrandMark';
import { Container } from '@/src/components/common/Container';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useServiceCatalog } from '@/src/contexts/ServiceCatalogContext';
import { NAVIGATION_ITEMS, TRUST_LINKS, VEDIC_PATHWAYS } from '@/src/data/navigation';
import type { MainServiceCategoryId } from '@/src/data/serviceCategoriesData';
import { SITE_COPY } from '@/src/data/translations';
import { hasHindiRoute, localizePath, ROUTES } from '@/src/lib/routes';
import {
  getServiceCategoryIcon,
  getSubServiceIcon,
} from '@/src/lib/serviceIcons';
import { buildWhatsAppUrl } from '@/src/lib/whatsapp';

export function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { categories, totalSubServices } = useServiceCatalog();
  const isHi = language === 'hi';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [activeCatId, setActiveCatId] = useState<MainServiceCategoryId>(
    categories[0]?.id ?? ''
  );
  const [scrolled, setScrolled] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLanguageSwitch = (targetLang: 'en' | 'hi') => {
    if (hasHindiRoute(location.pathname)) {
      const currentFullPath = `${location.pathname}${location.search}${location.hash}`;
      const targetPath = localizePath(currentFullPath, targetLang);
      if (targetPath !== currentFullPath) {
        setLanguage(targetLang);
        navigate(targetPath);
        return;
      }
    }
    setLanguage(targetLang);
  };

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openServicesMenu = () => {
    clearCloseTimer();
    setServicesMenuOpen(true);
  };

  const scheduleCloseServicesMenu = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setServicesMenuOpen(false);
    }, 150);
  };

  const closeAllMenus = () => {
    clearCloseTimer();
    setServicesMenuOpen(false);
    setMobileOpen(false);
    setMobileServicesOpen(false);
  };

  useEffect(() => {
    closeAllMenus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen && !servicesMenuOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAllMenus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileOpen, servicesMenuOpen]);

  const activeCategory =
    categories.find((cat) => cat.id === activeCatId) ?? categories[0] ?? null;

  const whatsappHref = buildWhatsAppUrl(
    isHi
      ? 'नमस्ते आराध्या जी, मुझे ज्योतिष परामर्श / बुकिंग की जानकारी चाहिए।'
      : 'Namaste Aaradhya Ji, I would like an astrology consultation.'
  );

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-shadow duration-200 bg-[#FCF7ED] border-b border-[#C89535]/28 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${
        scrolled || mobileOpen || servicesMenuOpen ? 'elevation-e2' : ''
      }`}
    >
      <div className="mx-auto w-full max-w-[1520px] px-3 sm:px-5 lg:px-6 xl:px-5 2xl:px-10 max-[359px]:px-2">
        <div className="flex h-[68px] sm:h-[76px] xl:h-[84px] items-center justify-between gap-2 sm:gap-3 xl:gap-3 2xl:gap-5">
          {/* Brand Identity */}
          <Link
            to={localizePath(ROUTES.home, language)}
            aria-label="ASTRO AARADHYA Home"
            className="inline-flex items-center min-h-[44px] shrink-0 max-[359px]:shrink max-[359px]:min-w-0 rounded-sm"
          >
            <span className="hidden sm:inline-flex">
              <BrandMark />
            </span>
            <span className="inline-flex sm:hidden">
              <BrandMark compact />
            </span>
          </Link>

          {/* Primary Desktop Navigation */}
          <nav
            aria-label={t(SITE_COPY.nav.primaryNavAria)}
            className="hidden xl:flex items-center gap-0.5 min-[1360px]:gap-1.5 2xl:gap-3"
          >
            {NAVIGATION_ITEMS.map((item) => {
              const isServices = item.path === ROUTES.services;

              if (isServices) {
                return (
                  <div
                    key={item.key}
                    className="relative flex items-center"
                    onMouseEnter={openServicesMenu}
                    onMouseLeave={scheduleCloseServicesMenu}
                    onFocus={openServicesMenu}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        scheduleCloseServicesMenu();
                      }
                    }}
                  >
                    <NavLink
                      to={localizePath(item.path, language)}
                      aria-haspopup="menu"
                      aria-expanded={servicesMenuOpen}
                      className={({ isActive }) =>
                        `relative inline-flex items-center gap-1 min-h-[44px] px-1.5 min-[1360px]:px-2 py-2 text-[15px] min-[1340px]:text-[16px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          isActive || servicesMenuOpen
                            ? 'text-[#7B5613]'
                            : 'text-[#433A4B] hover:text-[#241937]'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span>{t(item.label)}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-150 ${
                              servicesMenuOpen ? 'rotate-180 text-[#7B5613]' : 'opacity-75'
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute left-1.5 right-1.5 min-[1360px]:left-2 min-[1360px]:right-2 bottom-1 h-[2px] rounded-full bg-[#C89535] transition-opacity duration-150 ${
                              isActive || servicesMenuOpen ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                        </>
                      )}
                    </NavLink>
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.key}
                  to={localizePath(item.path, language)}
                  end={item.path === ROUTES.home}
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setServicesMenuOpen(false);
                  }}
                  className={({ isActive }) =>
                    `relative inline-flex items-center min-h-[44px] px-1.5 min-[1360px]:px-2 py-2 text-[15px] min-[1340px]:text-[16px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'text-[#7B5613]'
                        : 'text-[#433A4B] hover:text-[#241937]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{t(item.label)}</span>
                      <span
                        aria-hidden="true"
                        className={`absolute left-1.5 right-1.5 min-[1360px]:left-2 min-[1360px]:right-2 bottom-1 h-[2px] rounded-full bg-[#C89535] transition-opacity duration-150 ${
                          isActive ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls: WhatsApp CTA, Language Toggle & Mobile Drawer Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 2xl:gap-3 shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <div
              role="group"
              aria-label={t(SITE_COPY.languageToggle.ariaLabel)}
              className="inline-flex items-center gap-0.5 sm:gap-1 rounded-full border border-[#8F7448] bg-[#F5ECDA] p-0.5 sm:p-1 shrink-0"
            >
              <button
                type="button"
                onClick={() => handleLanguageSwitch('en')}
                aria-pressed={language === 'en'}
                className={`inline-flex items-center justify-center h-7 sm:h-8 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-medium tracking-[0.02em] whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#241937] text-[#FCF7ED]'
                    : 'text-[#433A4B] hover:text-[#241937]'
                }`}
              >
                {SITE_COPY.languageToggle.englishLabel}
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('hi')}
                aria-pressed={language === 'hi'}
                className={`inline-flex items-center justify-center h-7 sm:h-8 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-medium font-hindi whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                  language === 'hi'
                    ? 'bg-[#241937] text-[#FCF7ED]'
                    : 'text-[#433A4B] hover:text-[#241937]'
                }`}
              >
                {SITE_COPY.languageToggle.hindiLabel}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-cosmic-navigation"
              aria-label={
                mobileOpen ? t(SITE_COPY.nav.closeMenu) : t(SITE_COPY.nav.openMenu)
              }
              className="xl:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border border-[#8F7448] bg-[#FFFDF9] text-[#241937] hover:border-[#7B5613] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Hover Mega-Dropdown for Services (Dynamic Categories × Sub-Services) */}
      {servicesMenuOpen && activeCategory && (
        <div
          id="services-mega-dropdown"
          role="menu"
          aria-label={isHi ? 'ज्योतिष सेवा श्रेणियाँ' : 'Astrology Service Categories'}
          onMouseEnter={openServicesMenu}
          onMouseLeave={scheduleCloseServicesMenu}
          className="hidden xl:block absolute left-1/2 -translate-x-1/2 top-full mt-1 w-full max-w-[820px] rounded-2xl border border-[#8F7448] bg-[#FCF7ED] elevation-e3"
        >
          <Container className="py-6">
            <div className="grid grid-cols-12 gap-6 items-start">
              {/* Left Rail: 7 Main Categories */}
              <div className="col-span-4 border-r border-[#C89535]/25 pr-5 space-y-1">
                <p
                  className={`px-3 pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7B5613] ${
                    isHi ? 'font-hindi' : ''
                  }`}
                >
                  {isHi
                    ? `${categories.length} मुख्य श्रेणियाँ · ${totalSubServices} सेवाएँ`
                    : `${categories.length} Main Categories · ${totalSubServices} Readings`}
                </p>

                {categories.map((category) => {
                  const isActive = category.id === activeCategory.id;
                  const CatIcon = getServiceCategoryIcon(category.id);
                  return (
                    <Link
                      key={category.id}
                      to={localizePath(`${ROUTES.services}?category=${category.id}`, language)}
                      role="menuitem"
                      onMouseEnter={() => setActiveCatId(category.id)}
                      onFocus={() => setActiveCatId(category.id)}
                      onClick={closeAllMenus}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                        isActive
                          ? 'bg-[#241937] text-[#FCF7ED] font-semibold'
                          : 'text-[#241937] hover:bg-[#F5ECDA] font-medium'
                      } ${isHi ? 'font-hindi' : ''}`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <CatIcon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#E6C272]' : 'text-[#4B2E8A]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{t(category.title)}</span>
                      </span>
                      <span
                        className={`text-xs tabular-nums shrink-0 ${
                          isActive ? 'text-[#E6C272]' : 'text-[#7B5613]'
                        }`}
                      >
                        {category.services.length}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Right Panel: Selected Category Photo + All Sub-Services */}
              <div className="col-span-8 flex flex-col justify-between gap-5">
                <div className="flex items-center justify-between gap-5 pb-4 border-b border-[#C89535]/20">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 h-14 rounded-xl overflow-hidden bg-[#F5ECDA] border border-[#C89535]/30 shrink-0">
                      <img
                        src={activeCategory.photo}
                        alt={t(activeCategory.photoAlt)}
                        width={1200}
                        height={896}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3
                        className={`text-xl font-semibold text-[#241937] truncate ${
                          isHi ? 'font-hindi' : 'font-editorial'
                        }`}
                      >
                        {t(activeCategory.title)}
                      </h3>
                      <p
                        className={`text-xs text-[#6E6178] mt-0.5 line-clamp-1 ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        {t(activeCategory.tagline)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={localizePath(`${ROUTES.services}?category=${activeCategory.id}`, language)}
                    onClick={closeAllMenus}
                    className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full border border-[#8F7448] bg-[#FFFDF9] hover:border-[#241937] text-xs font-semibold text-[#241937] whitespace-nowrap shrink-0 transition-colors ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    <span>
                      {isHi ? 'पूरी श्रेणी देखें' : `View Category (${activeCategory.services.length})`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </div>

                {/* Sub-services Grid (Links straight to Booking with topic pre-selected) */}
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                  {activeCategory.services.map((sub) => {
                    const SubIcon = getSubServiceIcon(sub.id, activeCategory.id);
                    return (
                      <Link
                        key={sub.id}
                        to={localizePath(
                          `${ROUTES.booking}?service=${sub.bookingServiceId}&topic=${sub.id}`,
                          language
                        )}
                        role="menuitem"
                        onClick={closeAllMenus}
                        className="group flex items-start gap-2.5 rounded-xl border border-transparent hover:border-[#8F7448] hover:bg-[#FFFDF9] px-3 py-2.5 transition-colors"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4EEF9] border border-[#4B2E8A]/18 text-[#4B2E8A] group-hover:bg-[#4B2E8A] group-hover:text-[#FCF7ED] transition-colors"
                        >
                          <SubIcon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-[13px] font-semibold text-[#241937] group-hover:text-[#4B2E8A] leading-snug ${
                              isHi ? 'font-hindi' : ''
                            }`}
                          >
                            {t(sub.title)}
                          </p>
                          <p
                            className={`text-[11px] text-[#6E6178] mt-0.5 truncate ${
                              isHi ? 'font-hindi' : ''
                            }`}
                          >
                            {t(sub.chartFocus)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                {/* Bottom Quick Actions Bar */}
                <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#C89535]/20">
                  <Link
                    to={localizePath(ROUTES.services, language)}
                    onClick={closeAllMenus}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B5613] hover:text-[#241937] transition-colors ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    <span>
                      {isHi
                        ? `सभी ${categories.length} श्रेणियाँ व ${totalSubServices} परामर्श देखें`
                        : `Browse All ${categories.length} Categories & ${totalSubServices} Readings`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </Link>

                  <Link
                    to={localizePath(ROUTES.booking, language)}
                    onClick={closeAllMenus}
                    className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#35254F] text-xs font-semibold transition-colors whitespace-nowrap ${
                      isHi ? 'font-hindi' : ''
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isHi ? 'कॉल स्लॉट बुक करें' : 'Book Consultation'}</span>
                  </Link>
                </div>
              </div>
            </div>
          </Container>
        </div>
      )}

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-cosmic-navigation"
          className="xl:hidden border-t border-[#C89535]/25 bg-[#FCF7ED] max-h-[calc(100vh-68px)] sm:max-h-[calc(100vh-76px)] supports-[height:100dvh]:max-h-[calc(100dvh-68px-env(safe-area-inset-top))] sm:supports-[height:100dvh]:max-h-[calc(100dvh-76px-env(safe-area-inset-top))] pb-[env(safe-area-inset-bottom)] overflow-y-auto elevation-e3"
        >
          <Container className="py-4 space-y-4">
            <nav
              aria-label={t(SITE_COPY.nav.primaryNavAria)}
              className="grid grid-cols-1 sm:grid-cols-2 gap-1.5"
            >
              {NAVIGATION_ITEMS.map((item) => (
                <NavLink
                  key={item.key}
                  to={localizePath(item.path, language)}
                  end={item.path === ROUTES.home}
                  onClick={closeAllMenus}
                  className={({ isActive }) =>
                    `flex items-center justify-between min-h-[46px] px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#241937] text-[#FCF7ED]'
                        : 'text-[#241937] hover:bg-[#F5ECDA]'
                    }`
                  }
                >
                  <span>{t(item.label)}</span>
                  <span className="text-xs opacity-70" aria-hidden="true">
                    →
                  </span>
                </NavLink>
              ))}
            </nav>

            {/* Expandable 7 Service Categories Shortcut List on Mobile/Tablet */}
            <div className="pt-3 border-t border-[#C89535]/20">
              <button
                type="button"
                aria-expanded={mobileServicesOpen}
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                className={`flex items-center justify-between w-full min-h-[44px] px-3 py-2 rounded-lg font-semibold text-[#7B5613] hover:bg-[#F5ECDA] transition-colors cursor-pointer ${
                  isHi
                    ? 'font-hindi tracking-normal text-sm'
                    : 'text-xs uppercase tracking-[0.1em]'
                }`}
              >
                <span>
                  {isHi
                    ? `सेवा श्रेणियाँ (${categories.length} · ${totalSubServices} परामर्श)`
                    : `Service Categories (${categories.length} · ${totalSubServices})`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    mobileServicesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {mobileServicesOpen && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 px-1">
                  {categories.map((category) => {
                    const MobIcon = getServiceCategoryIcon(category.id);
                    return (
                      <Link
                        key={category.id}
                        to={localizePath(`${ROUTES.services}?category=${category.id}`, language)}
                        onClick={closeAllMenus}
                        className={`flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 rounded-lg bg-[#FFFDF9] border border-[#8F7448] text-xs font-medium text-[#241937] hover:border-[#7B5613] transition-colors ${
                          isHi ? 'font-hindi' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <MobIcon className="w-3.5 h-3.5 shrink-0 text-[#4B2E8A]" aria-hidden="true" />
                          <span className="truncate">{t(category.title)}</span>
                        </span>
                        <span className="text-xs font-semibold text-[#7B5613] tabular-nums shrink-0">
                          {category.services.length}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#C89535]/20">
              <p
                className={`px-2 pb-2 font-semibold text-[#7B5613] ${
                  isHi
                    ? 'font-hindi tracking-normal text-sm'
                    : 'text-xs uppercase tracking-[0.12em]'
                }`}
              >
                {isHi ? 'वैदिक ज्ञान एवं लेख' : 'Vedic Wisdom & Guides'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[...TRUST_LINKS, ...VEDIC_PATHWAYS].map((item) => (
                  <NavLink
                    key={item.key}
                    to={localizePath(item.path, language)}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      `flex items-center min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#241937] text-[#FCF7ED]'
                          : 'text-[#433A4B] hover:bg-[#F5ECDA]'
                      }`
                    }
                  >
                    {t(item.label)}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full min-h-[46px] px-4 py-2.5 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isHi
                    ? 'WhatsApp पर आराध्या से जुड़ें'
                    : 'Chat With Aaradhya on WhatsApp'}
                </span>
              </a>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
