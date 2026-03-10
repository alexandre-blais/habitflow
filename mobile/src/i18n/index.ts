import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import frCA from './locales/fr-CA.json';
import enCA from './locales/en-CA.json';

const resources = {
  'fr-CA': { translation: frCA },
  'en-CA': { translation: enCA },
};

// Detect device locale — default to fr-CA for Quebec
const deviceLocale = Localization.getLocales()[0]?.languageTag ?? 'fr-CA';
const defaultLocale = deviceLocale.startsWith('fr') ? 'fr-CA' : 'en-CA';

i18n.use(initReactI18next).init({
  resources,
  lng: defaultLocale,
  fallbackLng: 'fr-CA',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
