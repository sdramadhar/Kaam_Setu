/**
 * Kaam Setu UI Localization Dictionary (English, Hindi, Kannada)
 */
export type SupportedLang = 'en' | 'hi' | 'kn';

const TRANSLATIONS: Record<SupportedLang, Record<string, string>> = {
  en: {
    offlineBanner: 'You are offline. Showing cached view where available; server actions wait for connection.',
    backendUnavailable: 'Server temporarily unreachable. Saved drafts are preserved locally.',
    pendingSync: 'Pending Sync',
    syncNow: 'Sync Now',
    lowDataMode: 'Low Data Mode',
    installApp: 'Install App',
    updateAvailable: 'A newer version of Kaam Setu is ready.',
    updateNow: 'Update Safely',
    home: 'Home',
    findWork: 'Find Work',
    activeJobs: 'Active',
    messages: 'Messages',
    earnings: 'Earnings',
    more: 'More',
    notifications: 'Notifications',
    safety: 'SOS Safety',
    learn: 'SkillOS',
    welfare: 'Welfare',
    attendance: 'Attendance',
    agreements: 'Agreements',
    copilot: 'AI Copilot',
  },
  hi: {
    offlineBanner: 'आप ऑफ़लाइन हैं। सहेजे गए ड्राफ्ट सुरक्षित हैं और नेटवर्क आने पर सिंक होंगे।',
    backendUnavailable: 'सर्वर अभी उपलब्ध नहीं है। आपका डेटा स्थानीय रूप से सुरक्षित है।',
    pendingSync: 'सिंक बाकी',
    syncNow: 'अभी सिंक करें',
    lowDataMode: 'कम डेटा मोड',
    installApp: 'ऐप इंस्टॉल करें',
    updateAvailable: 'काम सेतु का नया अपडेट उपलब्ध है।',
    updateNow: 'अपडेट करें',
    home: 'होम',
    findWork: 'काम खोजें',
    activeJobs: 'सक्रिय काम',
    messages: 'संदेश',
    earnings: 'कमाई',
    more: 'अधिक',
    notifications: 'सूचनाएं',
    safety: 'आपातकालीन SOS',
    learn: 'कौशल सीखें',
    welfare: 'सरकारी योजनाएं',
    attendance: 'उपस्थिति',
    agreements: 'कार्य समझौते',
    copilot: 'AI सहायक',
  },
  kn: {
    offlineBanner: 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಉಳಿಸಿದ ಡ್ರಾಫ್ಟ್‌ಗಳು ಸುರಕ್ಷಿತವಾಗಿವೆ.',
    backendUnavailable: 'ಸರ್ವರ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ. ನಿಮ್ಮ ಮಾಹಿತಿ ಸುರಕ್ಷಿತವಾಗಿದೆ.',
    pendingSync: 'ಸಿಂಕ್ ಬಾಕಿ ಇದೆ',
    syncNow: 'ಈಗ ಸಿಂಕ್ ಮಾಡಿ',
    lowDataMode: 'ಕಡಿಮೆ ಡೇಟಾ ಮೋಡ್',
    installApp: 'ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್',
    updateAvailable: 'ಕಾಮ್ ಸೇತು ಹೊಸ ಆವೃತ್ತಿ ಸಿದ್ಧವಾಗಿದೆ.',
    updateNow: 'ಅಪ್‌ಡೇಟ್ ಮಾಡಿ',
    home: 'ಮುಖಪುಟ',
    findWork: 'ಕೆಲಸ ಹುಡುಕಿ',
    activeJobs: 'ಸಕ್ರಿಯ ಕೆಲಸ',
    messages: 'ಸಂದೇಶಗಳು',
    earnings: 'ಗಳಿಕೆ',
    more: 'ಇನ್ನಷ್ಟು',
    notifications: 'ಸೂಚನೆಗಳು',
    safety: 'ತುರ್ತು SOS',
    learn: 'ಕೌಶಲ್ಯ ಕಲಿಕೆ',
    welfare: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    attendance: 'ಹಾಜರಾತಿ',
    agreements: 'ಒಪ್ಪಂದಗಳು',
    copilot: 'AI ಸಹಾಯಕ',
  },
};

export function getStoredLanguage(): SupportedLang {
  if (typeof window === 'undefined') return 'en';
  const saved = (localStorage.getItem('kaamsetu_lang') || 'en').toLowerCase();
  return saved === 'hi' || saved === 'kn' ? saved : 'en';
}

export function setStoredLanguage(lang: SupportedLang): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('kaamsetu_lang', lang);
  window.dispatchEvent(new CustomEvent('kaamsetu:lang-changed', { detail: lang }));
}

export function t(key: string, lang?: SupportedLang): string {
  const active = lang || getStoredLanguage();
  return TRANSLATIONS[active]?.[key] || TRANSLATIONS.en[key] || key;
}
