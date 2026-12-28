import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  MAIN_SERVICE_CATEGORIES,
  TOTAL_SUB_SERVICES,
  type MainServiceCategory,
  type SubServiceItem,
} from '@/src/data/serviceCategoriesData';
import { fetchPublicServices } from '@/src/lib/servicesApi';

interface ServiceCatalogContextValue {
  categories: readonly MainServiceCategory[];
  totalCategories: number;
  totalSubServices: number;
  source: 'api' | 'static';
  refresh: () => Promise<void>;
  findSubServiceById: (
    subId: string
  ) => { category: MainServiceCategory; service: SubServiceItem } | null;
}

const ServiceCatalogContext = createContext<ServiceCatalogContextValue>({
  categories: MAIN_SERVICE_CATEGORIES,
  totalCategories: MAIN_SERVICE_CATEGORIES.length,
  totalSubServices: TOTAL_SUB_SERVICES,
  source: 'static',
  refresh: async () => undefined,
  findSubServiceById: () => null,
});

export function ServiceCatalogProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<readonly MainServiceCategory[]>(
    MAIN_SERVICE_CATEGORIES
  );
  const [source, setSource] = useState<'api' | 'static'>('static');

  const refresh = useCallback(async () => {
    const data = await fetchPublicServices();
    if (!data) return;

    const mapped: MainServiceCategory[] = data.categories.map((cat) => ({
      id: cat.id,
      title: cat.title,
      shortTab: cat.shortTab,
      tagline: cat.tagline,
      description: cat.description,
      photo: cat.photo,
      photoAlt: cat.photoAlt,
      idealFor: cat.idealFor,
      bookingServiceId: cat.bookingServiceId,
      services: cat.services.map((sub) => ({
        id: sub.id,
        title: sub.title,
        summary: sub.summary,
        chartFocus: sub.chartFocus,
        photo: sub.photo,
        bookingServiceId: sub.bookingServiceId,
      })),
    }));

    setCategories(mapped);
    setSource('api');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const totalSubServices = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.services.length, 0),
    [categories]
  );

  const findSubServiceById = useCallback(
    (subId: string) => {
      for (const category of categories) {
        const match = category.services.find((s) => s.id === subId);
        if (match) return { category, service: match };
      }
      return null;
    },
    [categories]
  );

  const value = useMemo<ServiceCatalogContextValue>(
    () => ({
      categories,
      totalCategories: categories.length,
      totalSubServices,
      source,
      refresh,
      findSubServiceById,
    }),
    [categories, totalSubServices, source, refresh, findSubServiceById]
  );

  return (
    <ServiceCatalogContext.Provider value={value}>
      {children}
    </ServiceCatalogContext.Provider>
  );
}

export function useServiceCatalog(): ServiceCatalogContextValue {
  return useContext(ServiceCatalogContext);
}
