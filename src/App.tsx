import { domAnimation, LazyMotion } from 'framer-motion';
import { AppRouter } from '@/src/app/AppRouter';
import { FestivalOffersProvider } from '@/src/contexts/FestivalOffersContext';
import { LanguageProvider } from '@/src/contexts/LanguageContext';
import { ServiceCatalogProvider } from '@/src/contexts/ServiceCatalogContext';
import { SiteBannersProvider } from '@/src/contexts/SiteBannersContext';
import { SiteContentProvider } from '@/src/contexts/SiteContentContext';

export default function App() {
  return (
    <LazyMotion features={domAnimation} strict>
      <LanguageProvider>
        <FestivalOffersProvider>
          <ServiceCatalogProvider>
            <SiteBannersProvider>
              <SiteContentProvider>
                <AppRouter />
              </SiteContentProvider>
            </SiteBannersProvider>
          </ServiceCatalogProvider>
        </FestivalOffersProvider>
      </LanguageProvider>
    </LazyMotion>
  );
}
