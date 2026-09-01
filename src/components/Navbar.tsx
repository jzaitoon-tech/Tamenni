import React from 'react';
import { 
  HeartPulse, 
  Stethoscope, 
  FlaskConical, 
  Pill, 
  Activity, 
  MessageSquareHeart, 
  PhoneCall, 
  Globe
} from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

export type NavTab = 'symptom' | 'lab' | 'medication' | 'vitals' | 'chat';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenEmergency: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  language,
  onToggleLanguage,
  onOpenEmergency,
}) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const navItems = [
    { id: 'symptom' as NavTab, label: t.navSymptom, icon: Stethoscope },
    { id: 'lab' as NavTab, label: t.navLabReport, icon: FlaskConical },
    { id: 'medication' as NavTab, label: t.navMedications, icon: Pill },
    { id: 'vitals' as NavTab, label: t.navVitals, icon: Activity },
    { id: 'chat' as NavTab, label: t.navChat, icon: MessageSquareHeart },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
      {/* Top Reassurance & Disclaimer Marquee */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
          <span className="font-medium text-slate-200">{t.appName}:</span>
          <span className="text-slate-400">{t.disclaimerBar}</span>
        </div>
        <button
          onClick={onOpenEmergency}
          className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 text-xs font-semibold px-2 py-0.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 rounded shrink-0 transition-colors ml-2"
          id="top-emergency-btn"
        >
          <PhoneCall className="w-3 h-3 text-rose-400" />
          <span>{t.emergencyButton}</span>
        </button>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Logo & Brand */}
          <div 
            onClick={() => onSelectTab('symptom')}
            className="flex items-center gap-3 cursor-pointer group"
            id="brand-logo-btn"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-linear-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                  {isAr ? 'طَمِّنِّي' : 'Tamenni'}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-teal-50 text-teal-700 border border-teal-200/60">
                  {isAr ? 'طبي ذكي' : 'Health AI'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {t.appTagline}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1.5 rounded-xl border border-slate-200/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  id={`nav-${item.id}`}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-teal-700 shadow-xs shadow-slate-300 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-600' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <button
              onClick={onToggleLanguage}
              id="language-toggle-btn"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
              title="Change Language / تغيير اللغة"
            >
              <Globe className="w-4 h-4 text-teal-600" />
              <span>{language === 'en' ? 'العربية' : 'English'}</span>
            </button>

            {/* Emergency Hotline Button */}
            <button
              onClick={onOpenEmergency}
              id="main-emergency-btn"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-lg text-xs sm:text-sm font-bold shadow-xs shadow-rose-600/30 transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span className="hidden sm:inline">{t.emergencyButton}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Horizontal Navigation Tabs Bar */}
      <div className="lg:hidden flex items-center overflow-x-auto px-4 py-2 border-t border-slate-200 bg-slate-50/80 gap-1.5 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
                isActive
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
