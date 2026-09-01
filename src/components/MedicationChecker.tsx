import React, { useState } from 'react';
import { 
  Pill, 
  Plus, 
  Trash2, 
  Sparkles, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Utensils, 
  ShieldCheck, 
  Info,
  RotateCcw
} from 'lucide-react';
import { Language, MedicationItem, MedicationAnalysisResponse } from '../types';
import { translations } from '../translations';

interface MedicationCheckerProps {
  language: Language;
}

export const MedicationChecker: React.FC<MedicationCheckerProps> = ({ language }) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const [medications, setMedications] = useState<MedicationItem[]>([
    { id: '1', name: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals' },
    { id: '2', name: 'Vitamin B12', dosage: '1000mcg', frequency: 'Once daily in the morning' },
  ]);

  const [newMedName, setNewMedName] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newFrequency, setNewFrequency] = useState('');
  const [conditions, setConditions] = useState('Type 2 Diabetes, Mild Hypertension');

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<MedicationAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleCombos = [
    {
      title: isAr ? 'أدوية السكري والمكملات' : 'Diabetes + Daily Supplements',
      meds: [
        { id: '1', name: 'Metformin', dosage: '500mg', frequency: 'Twice daily with meals' },
        { id: '2', name: 'Vitamin B12', dosage: '1000mcg', frequency: 'Once daily' },
        { id: '3', name: 'Vitamin D3', dosage: '2000 IU', frequency: 'Once daily with breakfast' },
      ],
      cond: 'Type 2 Diabetes'
    },
    {
      title: isAr ? 'ضغط الدم والكوليسترول' : 'Cardiovascular Regimen (BP + Statin)',
      meds: [
        { id: '1', name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily in morning' },
        { id: '2', name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily at bedtime' },
        { id: '3', name: 'Baby Aspirin', dosage: '81mg', frequency: 'Once daily after food' },
      ],
      cond: 'Hypertension, High Cholesterol'
    },
    {
      title: isAr ? 'المسكنات والمعدة' : 'Pain Relief & Stomach Antacids',
      meds: [
        { id: '1', name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed for joint pain' },
        { id: '2', name: 'Omeprazole', dosage: '20mg', frequency: '30 mins before breakfast' },
        { id: '3', name: 'Calcium + Magnesium', dosage: '500mg', frequency: 'Evening' },
      ],
      cond: 'Occasional joint inflammation, Acid Reflux'
    }
  ];

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;

    setMedications([
      ...medications,
      {
        id: Date.now().toString(),
        name: newMedName.trim(),
        dosage: newDosage.trim() || 'Standard',
        frequency: newFrequency.trim() || 'As directed',
      }
    ]);
    setNewMedName('');
    setNewDosage('');
    setNewFrequency('');
  };

  const handleRemoveMed = (id: string) => {
    setMedications(medications.filter(m => m.id !== id));
  };

  const handleApplyCombo = (combo: typeof sampleCombos[0]) => {
    setMedications(combo.meds);
    setConditions(combo.cond);
  };

  const handleCheck = async () => {
    if (medications.length === 0) {
      setError(isAr ? 'يرجى إضافة دواء أو مكمل واحد على الأقل' : 'Please add at least one medication or supplement');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/check-medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications,
          conditions,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to check medications');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(isAr ? 'تعذر فحص الأدوية، يرجى المحاولة مرة أخرى.' : 'Unable to check medications, please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3 border border-teal-400/30">
            <Pill className="w-3.5 h-3.5" />
            <span>{isAr ? 'سلامة الأدوية والتعارضات الدوائية والغذائية' : 'Pharmacological Safety & Interaction Screening'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {t.medHeaderTitle}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t.medHeaderSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Medication Input & List */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            {/* Quick Preset Regimens */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                {isAr ? 'أمثلة لبروتوكولات دوائية شائعة' : 'Sample Regimens to Test'}
              </label>
              <div className="space-y-1.5">
                {sampleCombos.map((combo, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyCombo(combo)}
                    className="w-full text-start p-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-xs font-semibold text-slate-700 transition-all flex items-center justify-between"
                  >
                    <span>{combo.title}</span>
                    <span className="text-[10px] text-teal-700 bg-teal-100 px-2 py-0.5 rounded font-mono">
                      {combo.meds.length} {isAr ? 'أدوية' : 'items'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add New Medication Form */}
            <form onSubmit={handleAddMed} className="space-y-3 pt-2 border-t border-slate-100">
              <label className="block text-sm font-bold text-slate-900">
                {t.addMedication}
              </label>
              <div>
                <input
                  type="text"
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  placeholder={t.medNamePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newDosage}
                  onChange={(e) => setNewDosage(e.target.value)}
                  placeholder={t.dosagePlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                />
                <input
                  type="text"
                  value={newFrequency}
                  onChange={(e) => setNewFrequency(e.target.value)}
                  placeholder={t.frequencyPlaceholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-teal-600" />
                <span>{t.addMedication}</span>
              </button>
            </form>

            {/* Current Medication List */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>{isAr ? 'قائمة أدويتك الحالية' : 'Current Regimen'} ({medications.length})</span>
                {medications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMedications([])}
                    className="text-slate-400 hover:text-rose-500 text-[11px] font-normal"
                  >
                    {isAr ? 'مسح الكل' : 'Clear all'}
                  </button>
                )}
              </div>

              {medications.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-400">
                  {isAr ? 'لم تتم إضافة أدوية بعد' : 'No medications added yet'}
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {medications.map((med) => (
                    <div
                      key={med.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-slate-900 text-xs sm:text-sm">{med.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {med.dosage} • {med.frequency}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMed(med.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Known Conditions Input */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'الحالات الصحية المشخصة (اختياري)' : 'Health Conditions (Optional)'}
              </label>
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="e.g. High Blood Pressure, Kidney Disease..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Check Button */}
            <button
              type="button"
              onClick={handleCheck}
              disabled={isLoading || medications.length === 0}
              id="submit-meds-btn"
              className="w-full py-3.5 bg-linear-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-teal-600/20 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{t.checkingMedsText}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t.checkMedicationsButton}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Interaction & Safety Results */}
        <div className="lg:col-span-7 space-y-6">
          {!result && !isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                <Pill className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? 'فحص التوافق وسلامة الأدوية' : 'Comprehensive Medication Safety Check'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {isAr
                    ? 'أضف أدويتك أو مكملاتك الحالية لنتأكد من عدم وجود تعارضات دوائية، وتأثيرات مع الأغذية، وأفضل أوقات التناول.'
                    : 'Enter your medications and supplements to screen for drug-drug interactions, food conflicts, and optimal dosing schedules.'}
                </p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs animate-pulse">
              <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center mx-auto">
                <Pill className="w-8 h-8 animate-spin" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-800">
                  {isAr ? 'جاري فحص التوافق والتعارضات الدوائية...' : 'Cross-referencing drug interaction & pharmacology database...'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? 'نراجع تأثير الأدوية مع بعضها ومع الأغذية والمكملات' : 'Checking multi-drug compatibility and absorption dynamics'}
                </p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-5 animate-fadeIn">
              {/* Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-teal-900 mb-1">
                      {isAr ? 'الملخص الصيدلاني للسلامة' : 'Pharmacology Safety Overview'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {result.summary}
                    </p>
                  </div>
                </div>

                {/* Interactions List */}
                {result.interactions && result.interactions.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {isAr ? 'التعارضات والتفاعلات الدوائية المكتشفة' : 'Identified Drug-Drug Interactions'}
                    </h4>
                    <div className="space-y-3">
                      {result.interactions.map((inter, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-xl border ${
                            inter.severity === 'major'
                              ? 'bg-rose-50 border-rose-200'
                              : inter.severity === 'moderate'
                              ? 'bg-amber-50 border-amber-200'
                              : 'bg-blue-50 border-blue-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="font-bold text-xs sm:text-sm text-slate-900">
                              {inter.drugsInvolved?.join(' + ')}
                            </span>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              inter.severity === 'major'
                                ? 'bg-rose-200 text-rose-900'
                                : inter.severity === 'moderate'
                                ? 'bg-amber-200 text-amber-900'
                                : 'bg-blue-200 text-blue-900'
                            }`}>
                              {inter.severity === 'major' ? t.interactionMajor : inter.severity === 'moderate' ? t.interactionModerate : t.interactionMinor}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed mb-2">
                            {inter.description}
                          </p>
                          <div className="text-xs font-semibold text-teal-800 bg-white/70 p-2 rounded-lg border border-slate-200/60">
                            <span className="font-bold">{isAr ? 'التوصية: ' : 'Recommendation: '}</span>
                            {inter.recommendation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Food Interactions */}
                {result.foodInteractions && result.foodInteractions.length > 0 && (
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2">
                      <Utensils className="w-4 h-4 text-amber-700" />
                      <span>{t.foodPrecautionsTitle}</span>
                    </h4>
                    <ul className="space-y-1 text-xs text-amber-900">
                      {result.foodInteractions.map((food, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-600 font-bold">•</span>
                          <span>{food}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Optimal Timing Advice */}
                {result.timingAdvice && result.timingAdvice.length > 0 && (
                  <div className="p-4 rounded-xl bg-teal-50/60 border border-teal-200/70">
                    <h4 className="text-xs font-bold text-teal-950 flex items-center gap-1.5 mb-2">
                      <Clock className="w-4 h-4 text-teal-700" />
                      <span>{t.timingAdviceTitle}</span>
                    </h4>
                    <ul className="space-y-1 text-xs text-teal-900">
                      {result.timingAdvice.map((advice, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                          <span>{advice}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Side Effects to Monitor */}
                {result.commonSideEffects && result.commonSideEffects.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-slate-400" />
                      <span>{t.sideEffectsTitle}</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {result.commonSideEffects.map((side, idx) => (
                        <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200">
                          {side}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 italic">
                  {result.disclaimer}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
