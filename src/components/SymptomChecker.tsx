import React, { useState } from 'react';
import { 
  Stethoscope, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Clock, 
  Heart, 
  Home, 
  Copy, 
  Check, 
  Printer, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  UserCheck, 
  ShieldCheck, 
  Flame,
  RotateCcw
} from 'lucide-react';
import { Language, SymptomAnalysisResponse, UrgencyLevel } from '../types';
import { translations } from '../translations';

interface SymptomCheckerProps {
  language: Language;
}

export const SymptomChecker: React.FC<SymptomCheckerProps> = ({ language }) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('1-2 days');
  const [severity, setSeverity] = useState(4);
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('female');
  const [bodyPart, setBodyPart] = useState('general');
  const [existingConditions, setExistingConditions] = useState('');
  const [currentMedications, setCurrentMedications] = useState('');
  const [allergies, setAllergies] = useState('');
  const [temperature, setTemperature] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SymptomAnalysisResponse | null>(null);
  const [copiedQuestions, setCopiedQuestions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      label: t.presetMigraine,
      bodyPart: 'head',
      severity: 6,
      duration: '1-2 days',
      text: isAr 
        ? 'أعاني من صداع نصفي نابض مع انزعاج شديد من الضوء وشعور طفيف بالغثيان.'
        : 'Throbbing one-sided headache with moderate light sensitivity and mild nausea for 24 hours.'
    },
    {
      label: t.presetFlu,
      bodyPart: 'general',
      severity: 5,
      duration: '3-7 days',
      text: isAr
        ? 'حمى خفيفة 38 درجة مع آلام عامة في العضلات وإرهاق وسعال جاف.'
        : 'Mild fever of 100.4°F with generalized muscle aches, dry cough, and fatigue.'
    },
    {
      label: t.presetStomach,
      bodyPart: 'abdomen',
      severity: 4,
      duration: '1-2 days',
      text: isAr
        ? 'شعور بالحموضة والحرقة في فم المعدة مع انتفاخ بعد تناول الوجبات الدسمة.'
        : 'Burning sensation in upper stomach with bloating and acid reflux after eating.'
    },
    {
      label: t.presetAllergy,
      bodyPart: 'head',
      severity: 3,
      duration: '3-7 days',
      text: isAr
        ? 'عطس متكرر مع حكة في العينين والأنف وسيلان شفاف دون حرارة.'
        : 'Frequent sneezing, itchy watery eyes, and clear runny nose without any fever.'
    }
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setSymptoms(p.text);
    setBodyPart(p.bodyPart);
    setSeverity(p.severity);
    setDuration(p.duration);
  };

  const handleReset = () => {
    setSymptoms('');
    setSeverity(4);
    setDuration('1-2 days');
    setBodyPart('general');
    setExistingConditions('');
    setCurrentMedications('');
    setAllergies('');
    setTemperature('');
    setBloodPressure('');
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError(isAr ? 'يرجى كتابة وصف للأعراض أولاً' : 'Please describe your symptoms first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms,
          duration,
          severity,
          age,
          gender,
          bodyPart,
          existingConditions: existingConditions.split(',').map(s => s.trim()).filter(Boolean),
          currentMedications,
          allergies,
          temperature,
          bloodPressure,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze symptoms');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(isAr ? 'تعذر الاتصال بخدمة التحليل الصحي، يرجى المحاولة مرة أخرى.' : 'Unable to connect to health analysis service, please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyDoctorQuestions = () => {
    if (!result?.questionsForDoctor) return;
    const text = result.questionsForDoctor.map((q, i) => `${i + 1}. ${q}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedQuestions(true);
    setTimeout(() => setCopiedQuestions(false), 2500);
  };

  const getUrgencyConfig = (level: UrgencyLevel) => {
    switch (level) {
      case 'emergency':
        return {
          bg: 'bg-rose-500',
          text: 'text-white',
          badgeBg: 'bg-rose-100 text-rose-800 border-rose-300',
          icon: AlertCircle,
          label: t.urgency_emergency,
        };
      case 'urgent':
        return {
          bg: 'bg-amber-500',
          text: 'text-white',
          badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
          icon: AlertTriangle,
          label: t.urgency_urgent,
        };
      case 'moderate':
        return {
          bg: 'bg-blue-600',
          text: 'text-white',
          badgeBg: 'bg-blue-100 text-blue-900 border-blue-300',
          icon: Stethoscope,
          label: t.urgency_moderate,
        };
      case 'low':
        return {
          bg: 'bg-teal-600',
          text: 'text-white',
          badgeBg: 'bg-teal-100 text-teal-900 border-teal-300',
          icon: CheckCircle2,
          label: t.urgency_low,
        };
      case 'self_care':
      default:
        return {
          bg: 'bg-emerald-600',
          text: 'text-white',
          badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          icon: Heart,
          label: t.urgency_self_care,
        };
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3 border border-teal-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'فرز وتحليل سريري مدعوم بالذكاء الاصطناعي' : 'AI Clinical Triage & Reassurance'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {t.symptomHeaderTitle}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t.symptomHeaderSubtitle}
          </p>
        </div>
      </div>

      {/* Main Grid: Form on Left, Results on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Symptom Input Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-7 space-y-6">
            {/* Quick Presets */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                {t.quickPresetsTitle}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-start p-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 text-xs font-medium text-slate-700 transition-all"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-5">
              {/* Symptom Description Textarea */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-1.5" htmlFor="symptom-input">
                  {t.describeSymptomsLabel} <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="symptom-input"
                  rows={4}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder={t.describeSymptomsPlaceholder}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-slate-900 text-sm placeholder:text-slate-400 transition-all resize-none"
                  required
                />
              </div>

              {/* Body Region Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t.bodyRegionLabel}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(t.bodyRegions).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBodyPart(key)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all text-center ${
                        bodyPart === key
                          ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration & Severity */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                    {t.durationLabel}
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    {Object.entries(t.durationOptions).map(([k, v]) => (
                      <option key={k} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Severity Slider */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <Flame className={`w-4 h-4 ${severity >= 7 ? 'text-rose-500' : severity >= 4 ? 'text-amber-500' : 'text-teal-500'}`} />
                      <span>{t.severityLabel}</span>
                    </label>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      severity >= 8 
                        ? 'bg-rose-100 text-rose-800' 
                        : severity >= 5 
                        ? 'bg-amber-100 text-amber-800' 
                        : 'bg-teal-100 text-teal-800'
                    }`}>
                      {severity} / 10
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={severity}
                    onChange={(e) => setSeverity(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-medium mt-1">
                    <span>{isAr ? '1 - خفيف جداً' : '1 - Mild'}</span>
                    <span>{isAr ? '5 - متوسط' : '5 - Moderate'}</span>
                    <span>{isAr ? '10 - شديد حاد' : '10 - Severe'}</span>
                  </div>
                </div>
              </div>

              {/* Advanced Patient Context Collapsible */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full py-2 text-xs font-bold text-slate-700 hover:text-teal-700 transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-teal-600" />
                    {isAr ? 'معلومات صحية إضافية وتاريخ مرضي (اختياري)' : 'Additional Patient Context & Vitals (Optional)'}
                  </span>
                  {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showAdvanced && (
                  <div className="space-y-3 pt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">{t.ageLabel}</label>
                        <input
                          type="number"
                          placeholder="e.g. 34"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">{t.genderLabel}</label>
                        <select
                          value={gender}
                          onChange={(e) => setGender(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                        >
                          <option value="female">{t.genderOptions.female}</option>
                          <option value="male">{t.genderOptions.male}</option>
                          <option value="other">{t.genderOptions.other}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">{t.medicalHistoryLabel}</label>
                      <input
                        type="text"
                        placeholder={isAr ? 'مثال: ربو، سكري، ضغط...' : 'e.g. Asthma, Hypertension, Diabetes...'}
                        value={existingConditions}
                        onChange={(e) => setExistingConditions(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">{t.medicationsLabel}</label>
                        <input
                          type="text"
                          placeholder="e.g. Metformin, Aspirin"
                          value={currentMedications}
                          onChange={(e) => setCurrentMedications(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">{t.allergiesLabel}</label>
                        <input
                          type="text"
                          placeholder="e.g. Penicillin, Pollen"
                          value={allergies}
                          onChange={(e) => setAllergies(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {isAr ? 'الحرارة (إذا قستها)' : 'Temperature (if measured)'}
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 37.5°C / 99.5°F"
                          value={temperature}
                          onChange={(e) => setTemperature(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {isAr ? 'ضغط الدم (إذا قسته)' : 'Blood Pressure (if measured)'}
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 120/80"
                          value={bloodPressure}
                          onChange={(e) => setBloodPressure(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  id="submit-symptom-btn"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-linear-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-teal-600/20 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.analyzingText}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{t.analyzeButton}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="p-3 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                  title={t.resetButton}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: AI Triage & Reassurance Output */}
        <div className="lg:col-span-6 space-y-6">
          {!result && !isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                <Stethoscope className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? 'في انتظار وصفك للأعراض' : 'Ready for Your Health Evaluation'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {isAr
                    ? 'اكتب الأعراض التي تشعر بها في النموذج وسيقدم لك طمني تقييماً سريرياً وطمأنينة وإرشادات مخصصة للمتابعة.'
                    : 'Fill out your symptoms or select a quick example. Tamenni AI will compute triage urgency, comfort steps, and questions for your doctor.'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                  <div className="text-[11px] font-bold text-slate-700">{isAr ? 'طمأنينة واعية' : 'Clinical Reassurance'}</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <HelpCircle className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                  <div className="text-[11px] font-bold text-slate-700">{isAr ? 'أسئلة للطبيب' : 'Doctor Questions'}</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <Home className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                  <div className="text-[11px] font-bold text-slate-700">{isAr ? 'رعاية منزلية' : 'Home Comfort'}</div>
                </div>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs animate-pulse">
              <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center mx-auto">
                <Heart className="w-8 h-8 animate-bounce" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-800">
                  {isAr ? 'جاري الفرز الطبي وجمع إرشادات الطمأنينة...' : 'Analyzing clinical indicators & building reassurance report...'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? 'نراجع شدة الأعراض، التوقيت، والعوامل المرافقة' : 'Cross-referencing symptom timelines and severity markers'}
                </p>
              </div>
              <div className="w-48 h-2 bg-slate-100 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-teal-500 rounded-full animate-indeterminate" />
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-5 animate-fadeIn">
              {/* Urgency Status Banner */}
              {(() => {
                const urgency = getUrgencyConfig(result.urgencyLevel);
                const Icon = urgency.icon;
                return (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className={`${urgency.bg} ${urgency.text} p-5 flex items-start gap-3.5`}>
                      <div className="p-2 bg-white/20 rounded-xl shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-semibold uppercase tracking-wider opacity-90">
                          {isAr ? 'مستوى الإلحاح المقترح' : 'Evaluated Urgency Status'}
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold mt-0.5">
                          {result.urgencyTitle || urgency.label}
                        </h2>
                        {result.recommendedTimeframe && (
                          <div className="flex items-center gap-1.5 text-xs mt-1.5 opacity-95">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{isAr ? 'الإطار الزمني للمتابعة: ' : 'Recommended Action: '} {result.recommendedTimeframe}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Reassurance Summary Narrative */}
                    <div className="p-5 bg-teal-50/40 border-b border-slate-100">
                      <div className="flex items-start gap-2.5">
                        <Heart className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-teal-900 mb-1">
                            {t.reassuranceTitle}
                          </h4>
                          <p className="text-slate-800 text-xs sm:text-sm leading-relaxed">
                            {result.reassuranceSummary}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Content Sections */}
                    <div className="p-5 sm:p-6 space-y-6">
                      {/* Potential Conditions */}
                      {result.possibleConditions && result.possibleConditions.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-teal-600" />
                            <span>{t.conditionsTitle}</span>
                          </h4>
                          <div className="space-y-3">
                            {result.possibleConditions.map((cond, idx) => (
                              <div key={idx} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-bold text-slate-900 text-sm">
                                    {isAr && cond.arabicName ? cond.arabicName : cond.name}
                                  </span>
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                    cond.likelihood === 'high' 
                                      ? 'bg-amber-100 text-amber-900' 
                                      : 'bg-slate-200 text-slate-700'
                                  }`}>
                                    {cond.likelihood === 'high' ? t.likelihoodHigh : cond.likelihood === 'moderate' ? t.likelihoodModerate : t.likelihoodLow}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                                  {cond.description}
                                </p>
                                {cond.recommendedSpecialist && (
                                  <div className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
                                    <span>{t.specialistHeader}</span>
                                    <span className="bg-teal-100/70 px-2 py-0.5 rounded-md">{cond.recommendedSpecialist}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Red Flags Alert Section */}
                      {result.redFlags && result.redFlags.length > 0 && (
                        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                          <h4 className="text-xs font-bold text-rose-900 flex items-center gap-1.5 mb-2">
                            <AlertTriangle className="w-4 h-4 text-rose-600" />
                            <span>{t.redFlagsTitle}</span>
                          </h4>
                          <ul className="space-y-1.5 text-xs text-rose-800">
                            {result.redFlags.map((flag, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-rose-500 font-bold">•</span>
                                <span>{flag}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Home Comfort Care */}
                      {result.homeComfortCare && result.homeComfortCare.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                            <Home className="w-4 h-4 text-emerald-600" />
                            <span>{t.comfortCareTitle}</span>
                          </h4>
                          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                            {result.homeComfortCare.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Questions for Doctor */}
                      {result.questionsForDoctor && result.questionsForDoctor.length > 0 && (
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                              <HelpCircle className="w-4 h-4 text-teal-600" />
                              <span>{t.questionsTitle}</span>
                            </h4>
                            <button
                              type="button"
                              onClick={copyDoctorQuestions}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-2 py-1 rounded transition-colors"
                            >
                              {copiedQuestions ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{isAr ? 'تم النسخ' : 'Copied!'}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>{isAr ? 'نسخ الأسئلة' : 'Copy'}</span>
                                </>
                              )}
                            </button>
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {result.questionsForDoctor.map((q, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-teal-600 font-bold">{idx + 1}.</span>
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Export / Print Brief */}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500">
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 font-semibold text-slate-700 transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>{t.exportReport}</span>
                        </button>
                        <span className="italic">{result.disclaimer}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
