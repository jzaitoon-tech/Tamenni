import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { SymptomChecker } from './components/SymptomChecker';
import { LabReportAnalyzer } from './components/LabReportAnalyzer';
import { MedicationChecker } from './components/MedicationChecker';
import { VitalsTracker } from './components/VitalsTracker';
import { HealthChat } from './components/HealthChat';
import { EmergencyModal } from './components/EmergencyModal';
import { Language } from './types';
import { translations } from './translations';
import { ShieldCheck, HeartPulse, Heart, PhoneCall } from 'lucide-react';

export function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('tamenni_lang') as Language;
    return saved === 'ar' || saved === 'en' ? saved : 'en';
  });

  const [currentTab, setCurrentTab] = useState<NavTab>('symptom');
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('tamenni_lang', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => (prev === 'en' ? 'ar' : 'en'));
  };

  const t = translations[language];
  const isAr = language === 'ar';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-teal-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        language={language}
        onToggleLanguage={toggleLanguage}
        onOpenEmergency={() => setIsEmergencyOpen(true)}
      />

      {/* Main View Router */}
      <main className="flex-1 pb-12">
        {currentTab === 'symptom' && <SymptomChecker language={language} />}
        {currentTab === 'lab' && <LabReportAnalyzer language={language} />}
        {currentTab === 'medication' && <MedicationChecker language={language} />}
        {currentTab === 'vitals' && <VitalsTracker language={language} />}
        {currentTab === 'chat' && <HealthChat language={language} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Detailed Compliance & Reassurance Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/50 border border-teal-100 flex items-start gap-3.5">
            <ShieldCheck className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <span className="font-bold text-teal-950 block mb-1">
                {isAr ? 'بيان الشفافية والمسؤولية الطبية لمنصة طمني:' : 'Tamenni Medical & Safety Disclaimer:'}
              </span>
              {t.disclaimerDetailed}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-xs">
                <HeartPulse className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-800">{isAr ? 'طَمِّنِّي' : 'Tamenni'}</span>
              <span>•</span>
              <span>{isAr ? 'جميع الحقوق محفوظة' : 'All rights reserved'} © {new Date().getFullYear()}</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsEmergencyOpen(true)}
                className="text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1"
              >
                <PhoneCall className="w-3 h-3" />
                <span>{t.emergencyButton}</span>
              </button>
              <button
                onClick={toggleLanguage}
                className="text-teal-700 hover:text-teal-800 font-semibold"
              >
                {language === 'en' ? 'تصفح بالعربية' : 'Switch to English'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Emergency Hotline Modal */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        language={language}
      />
    </div>
  );
}

export default App;
