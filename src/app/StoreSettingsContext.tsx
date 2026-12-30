import * as React from 'react';
import { fetchPublicSettings } from '@/services/settings.api';
import { StoreSettings } from '@/types/settings';

const DEFAULT_SETTINGS: StoreSettings = {
  _id: 'default',
  storeName: 'Gift & more',
  address: 'Nemji Market, Ranoli, Sikar, Rajasthan, India',
  whatsappNumber: '+918233277125',
  instagramUrl: 'https://instagram.com/giftn.more/',
  deliveryCharge: 50,
  freeDeliveryThreshold: 999,
  codEnabled: true,
  announcementText: 'Cash on Delivery available • Custom & Personalized Gifts',
  isStoreOpen: true,
};

interface StoreSettingsContextValue {
  settings: StoreSettings;
  isLoading: boolean;
}

const StoreSettingsContext = React.createContext<StoreSettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  isLoading: false,
});

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<StoreSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    fetchPublicSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {
        // Keep safe business defaults if API is unreachable during offline preview
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = React.useMemo(() => ({ settings, isLoading }), [settings, isLoading]);

  return (
    <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>
  );
}

export function useStoreSettings(): StoreSettingsContextValue {
  return React.useContext(StoreSettingsContext);
}
