import React from 'react';
import { PhoneCall, AlertTriangle, X, ShieldAlert, HeartPulse } from 'lucide-react';
import { Language } from '../types';
import { translations } from '../translations';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;
  const t = translations[language];
  const isAr = language === 'ar';

  const emergencyNumbers = [
    { country: isAr ? 'المملكة العربية السعودية' : 'Saudi Arabia', police: '999', ambulance: '997', civil: '998' },
    { country: isAr ? 'الإمارات العربية المتحدة' : 'United Arab Emirates', police: '999', ambulance: '998', civil: '997' },
    { country: isAr ? 'مصر' : 'Egypt', police: '122', ambulance: '123', civil: '180' },
    { country: isAr ? 'الأردن' : 'Jordan', police: '911', ambulance: '911', civil: '911' },
    { country: isAr ? 'الكويت' : 'Kuwait', police: '112', ambulance: '112', civil: '112' },
    { country: isAr ? 'قطر' : 'Qatar', police: '999', ambulance: '999', civil: '999' },
    { country: isAr ? 'الولايات المتحدة / كندا' : 'USA / Canada', police: '911', ambulance: '911', civil: '911' },
    { country: isAr ? 'المملكة المتحدة' : 'United Kingdom', police: '999', ambulance: '999', civil: '999' },
    { country: isAr ? 'الاتحاد الأوروبي' : 'European Union', police: '112', ambulance: '112', civil: '112' },
  ];

  const criticalSymptoms = isAr
    ? [
        'ألم شديد أو ضاغط في منتصف الصدر يمتد للذراع أو الفك',
        'صعوبة حادة ومفاجئة في التنفس أو الاختناق',
        'خدر أو شلل مفاجئ في جانب واحد من الوجه أو الجسم',
        'صعوبة مفاجئة في التحدث أو تشوش الرؤية',
        'فقدان الوعي أو نوبات تشنج حادة',
        'نزيف حاد مستمر لا يتوقف بالضغط المباشر',
      ]
    : [
        'Crushing chest pressure or tight squeezing pain radiating to arm or jaw',
        'Severe, sudden difficulty breathing or choking sensation',
        'Sudden facial drooping, arm weakness, or one-sided numbness (Stroke signs)',
        'Sudden slurred speech or acute vision loss',
        'Loss of consciousness or severe seizures',
        'Severe uncontrolled bleeding not stopping with direct pressure',
      ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-rose-200"
        id="emergency-modal"
      >
        <div className="bg-rose-600 text-white p-6 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{t.emergencyButton}</h2>
              <p className="text-rose-100 text-xs sm:text-sm">{t.emergencyNotice}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
            id="close-emergency-btn"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Critical Red Flags */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
            <h3 className="font-semibold text-rose-900 flex items-center gap-2 mb-3 text-sm sm:text-base">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              {isAr ? 'متى يجب طلب الإسعاف فوراً دون تردد؟' : 'When to Call Emergency Services Immediately:'}
            </h3>
            <ul className="grid sm:grid-cols-2 gap-2 text-xs sm:text-sm text-rose-800">
              {criticalSymptoms.map((sym, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>{sym}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Regional Numbers */}
          <div>
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 mb-3 text-sm sm:text-base">
              <PhoneCall className="w-5 h-5 text-teal-600" />
              {isAr ? 'أرقام الطوارئ والإسعاف حسب الدولة' : 'Emergency Dispatch Numbers by Country'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {emergencyNumbers.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-800 text-sm">{item.country}</div>
                    <div className="text-xs text-slate-500">
                      {isAr ? 'الإسعاف: ' : 'Ambulance: '}
                      <span className="font-bold text-rose-600">{item.ambulance}</span>
                    </div>
                  </div>
                  <a
                    href={`tel:${item.ambulance}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {item.ambulance}
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-100 rounded-xl p-4 text-xs text-slate-600 text-center">
            {isAr
              ? 'تطبيق طمني هو أداة رقمية مساعدة ولا يقدم خدمات الاستجابة الميدانية للطوارئ. إذا كنت في خطر حقيقي، يرجى التوجه لأقرب مستشفى فوراً.'
              : 'Tamenni is a digital wellness and reassurance tool and does not dispatch emergency units. If you are experiencing an acute crisis, go to the nearest emergency room immediately.'}
          </div>
        </div>
      </div>
    </div>
  );
};
