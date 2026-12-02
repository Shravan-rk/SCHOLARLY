import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const translations = {
  en: {
    'nav.home': 'Home',
    'nav.scholarships': 'Scholarships',
    'nav.schemes': 'Government Schemes',
    'nav.eligibility': 'Eligibility Checker',
    'nav.dashboard': 'Dashboard',
    'nav.saved': 'Saved',
    'nav.profile': 'Profile',
    'nav.admin': 'Admin',
    'nav.login': 'Log in',
    'nav.register': 'Get Started',
    'nav.logout': 'Log out',
    'hero.headline1': 'Your Dreams Deserve',
    'hero.headline2': 'Financial Support.',
    'hero.subtitle':
      'Discover scholarships and government schemes that match your eligibility. Find opportunities, check your eligibility and move towards your future.',
    'cta.check': 'Check My Eligibility',
    'cta.explore': 'Explore Scholarships',
    'cta.viewAll': 'View all',
    'cta.learnMore': 'Learn more',
    'common.loading': 'Loading…',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.save': 'Save',
    'common.saved': 'Saved',
    'common.apply': 'Apply Now',
    'common.eligible': 'Eligible',
    'common.potential': 'Potentially Eligible',
    'common.notEligible': 'Not Eligible',
    'home.stats.scholarships': 'Scholarships available',
    'home.stats.schemes': 'Government schemes listed',
    'home.stats.students': 'Students guided',
    'home.how.title': 'How SCHOLARLY works',
    'home.why.title': 'Why choose SCHOLARLY',
    'home.faq.title': 'Frequently asked questions',
    'home.featured.title': 'Featured scholarships',
    'home.schemes.title': 'Popular government schemes',
    'footer.disclaimer':
      'SCHOLARLY is a demonstration platform. Scheme details are sample data and must be verified on official government portals. We do not guarantee eligibility or approval.',
  },
  kn: {
    'nav.home': 'ಮುಖಪುಟ',
    'nav.scholarships': 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    'nav.schemes': 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    'nav.eligibility': 'ಅರ್ಹತೆ ಪರಿಶೀಲನೆ',
    'nav.dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'nav.saved': 'ಉಳಿಸಿದವು',
    'nav.profile': 'ಪ್ರೊಫೈಲ್',
    'nav.admin': 'ನಿರ್ವಾಹಕ',
    'nav.login': 'ಲಾಗಿನ್',
    'nav.register': 'ಪ್ರಾರಂಭಿಸಿ',
    'nav.logout': 'ಲಾಗ್ ಔಟ್',
    'hero.headline1': 'ನಿಮ್ಮ ಕನಸುಗಳಿಗೆ ಬೇಕು',
    'hero.headline2': 'ಆರ್ಥಿಕ ಬೆಂಬಲ.',
    'hero.subtitle':
      'ನಿಮ್ಮ ಅರ್ಹತೆಗೆ ಹೊಂದುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಕಂಡುಕೊಳ್ಳಿ. ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಭವಿಷ್ಯದತ್ತ ಸಾಗಿ.',
    'cta.check': 'ನನ್ನ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
    'cta.explore': 'ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
    'cta.viewAll': 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ',
    'cta.learnMore': 'ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ',
    'common.loading': 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
    'common.search': 'ಹುಡುಕಿ',
    'common.filter': 'ಫಿಲ್ಟರ್',
    'common.save': 'ಉಳಿಸಿ',
    'common.saved': 'ಉಳಿಸಲಾಗಿದೆ',
    'common.apply': 'ಈಗ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ',
    'common.eligible': 'ಅರ್ಹರು',
    'common.potential': 'ಸಂಭಾವ್ಯ ಅರ್ಹರು',
    'common.notEligible': 'ಅರ್ಹರಲ್ಲ',
    'home.stats.scholarships': 'ಲಭ್ಯವಿರುವ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    'home.stats.schemes': 'ಪಟ್ಟಿ ಮಾಡಿದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    'home.stats.students': 'ಮಾರ್ಗದರ್ಶನ ಪಡೆದ ವಿದ್ಯಾರ್ಥಿಗಳು',
    'home.how.title': 'SCHOLARLY ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    'home.why.title': 'SCHOLARLY ಏಕೆ ಆಯ್ಕೆ ಮಾಡಬೇಕು',
    'home.faq.title': 'ಪದೇ ಪದೇ ಕೇಳುವ ಪ್ರಶ್ನೆಗಳು',
    'home.featured.title': 'ವಿಶೇಷ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    'home.schemes.title': 'ಜನಪ್ರಿಯ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    'footer.disclaimer':
      'SCHOLARLY ಒಂದು ಪ್ರದರ್ಶನ ವೇದಿಕೆ. ಯೋಜನೆಗಳ ಮಾಹಿತಿ ಮಾದರಿ ಡೇಟಾ ಆಗಿದ್ದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳಲ್ಲಿ ಪರಿಶೀಲಿಸಬೇಕು. ನಾವು ಅರ್ಹತೆ ಅಥವಾ ಅನುಮೋದನೆಯ ಖಾತರಿ ನೀಡುವುದಿಲ್ಲ.',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('scholarly_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scholarly_lang', lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const t = (key) => translations[lang]?.[key] ?? translations.en[key] ?? key;
    return { lang, setLang, toggle: () => setLang((l) => (l === 'en' ? 'kn' : 'en')), t };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useI18n must be used within LanguageProvider');
  return ctx;
}
