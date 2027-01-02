import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ConsentBanner } from '@/src/components/common/ConsentBanner';
import { FestivalSideSlideCard } from '@/src/components/common/FestivalSideSlideCard';
import { ScrollQuickButtons } from '@/src/components/common/ScrollQuickButtons';
import { WhatsAppFloatButton } from '@/src/components/common/WhatsAppFloatButton';
import { Footer } from '@/src/components/layout/Footer';
import { Navbar } from '@/src/components/layout/Navbar';
import { OPEN_FIRST_INTRO_EVENT } from '@/src/lib/dailyWindow';

const FirstIntroModal = lazy(() =>
  import('@/src/components/common/FirstIntroModal').then((m) => ({
    default: m.FirstIntroModal,
  }))
);

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { pathname } = useLocation();
  const [mountIntroModal, setMountIntroModal] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    const handleManualOpen = () => {
      setMountIntroModal(true);
    };
    window.addEventListener(OPEN_FIRST_INTRO_EVENT, handleManualOpen);

    return () => {
      window.removeEventListener(OPEN_FIRST_INTRO_EVENT, handleManualOpen);
    };
  }, []);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FCF7ED] text-[#241937] overflow-x-clip">
      <Navbar />
      <main className="relative z-10 flex-1 pt-[calc(68px+env(safe-area-inset-top))] sm:pt-[calc(76px+env(safe-area-inset-top))] xl:pt-[calc(84px+env(safe-area-inset-top))]">
        {children}
      </main>
      <Footer />
      <FestivalSideSlideCard />
      <ScrollQuickButtons />
      <WhatsAppFloatButton />
      <ConsentBanner />
      {mountIntroModal && (
        <Suspense fallback={null}>
          <FirstIntroModal initialOpen />
        </Suspense>
      )}
    </div>
  );
}
