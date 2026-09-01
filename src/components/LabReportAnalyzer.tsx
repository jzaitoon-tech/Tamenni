import React, { useState } from 'react';
import { 
  FlaskConical, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle, 
  Salad, 
  CalendarClock, 
  FileText, 
  RotateCcw,
  Printer
} from 'lucide-react';
import { Language, LabAnalysisResponse, BiomarkerResult } from '../types';
import { translations } from '../translations';

interface LabReportAnalyzerProps {
  language: Language;
}

export const LabReportAnalyzer: React.FC<LabReportAnalyzerProps> = ({ language }) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const [labText, setLabText] = useState('');
  const [panelType, setPanelType] = useState('General');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LabAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presets = [
    {
      title: t.presetCBC,
      type: 'Complete Blood Count',
      content: `WBC (White Blood Cells): 7.2 x10^3/uL (Ref: 4.5 - 11.0)
RBC (Red Blood Cells): 4.8 x10^6/uL (Ref: 4.3 - 5.9)
Hemoglobin (Hb): 14.5 g/dL (Ref: 13.5 - 17.5)
Hematocrit: 43.2 % (Ref: 41.0 - 50.0)
Platelets: 245 x10^3/uL (Ref: 150 - 450)
MCV: 88 fL (Ref: 80 - 100)`
    },
    {
      title: t.presetLipid,
      type: 'Lipid Profile',
      content: `Total Cholesterol: 228 mg/dL (Ref: < 200) [HIGH]
Triglycerides: 165 mg/dL (Ref: < 150) [BORDERLINE HIGH]
HDL (Good Cholesterol): 42 mg/dL (Ref: > 40) [NORMAL]
LDL (Bad Cholesterol): 153 mg/dL (Ref: < 100) [HIGH]
Non-HDL Cholesterol: 186 mg/dL (Ref: < 130) [ELEVATED]`
    },
    {
      title: t.presetMetabolic,
      type: 'Comprehensive Metabolic Panel',
      content: `Glucose Fasting: 106 mg/dL (Ref: 70 - 99) [SLIGHTLY HIGH]
BUN (Blood Urea Nitrogen): 16 mg/dL (Ref: 7 - 20)
Creatinine: 0.9 mg/dL (Ref: 0.6 - 1.2)
eGFR: > 90 mL/min/1.73m2 (Ref: > 60)
ALT (SGPT): 28 U/L (Ref: 7 - 56)
AST (SGOT): 22 U/L (Ref: 10 - 40)
Sodium: 140 mEq/L (Ref: 135 - 145)
Potassium: 4.2 mEq/L (Ref: 3.5 - 5.0)`
    },
    {
      title: t.presetThyroid,
      type: 'Thyroid Function',
      content: `TSH (Thyroid Stimulating Hormone): 3.2 uIU/mL (Ref: 0.45 - 4.50) [NORMAL]
Free T4: 1.2 ng/dL (Ref: 0.8 - 1.8) [NORMAL]
Free T3: 3.1 pg/mL (Ref: 2.3 - 4.2) [NORMAL]`
    },
    {
      title: t.presetDiabetes,
      type: 'Diabetes Panel',
      content: `Fasting Blood Glucose: 114 mg/dL (Ref: 70 - 99) [HIGH]
HbA1c (Glycated Hemoglobin): 5.9 % (Ref: 4.0 - 5.6%) [PREDIABETES RANGE]
Estimated Average Glucose (eAG): 123 mg/dL`
    }
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setLabText(p.content);
    setPanelType(p.type);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labText.trim()) {
      setError(isAr ? 'يرجى لصق أو كتابة نص نتائج التحليل أولاً' : 'Please paste or type your lab report results first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labText,
          panelType,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze lab report');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(isAr ? 'تعذر تحليل التقرير المخبري، يرجى المحاولة مرة أخرى.' : 'Unable to analyze lab report, please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: BiomarkerResult['status']) => {
    switch (status) {
      case 'critical':
        return {
          bg: 'bg-rose-100 text-rose-800 border-rose-300',
          icon: AlertCircle,
          label: t.statusCritical,
        };
      case 'high':
        return {
          bg: 'bg-amber-100 text-amber-900 border-amber-300',
          icon: TrendingUp,
          label: t.statusHigh,
        };
      case 'low':
        return {
          bg: 'bg-blue-100 text-blue-900 border-blue-300',
          icon: TrendingDown,
          label: t.statusLow,
        };
      case 'normal':
      default:
        return {
          bg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
          icon: CheckCircle2,
          label: t.statusNormal,
        };
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3 border border-teal-400/30">
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{isAr ? 'ترجمة سريرية واعية لنتائج المختبر' : 'Plain Language Lab Report Translation'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {t.labHeaderTitle}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t.labHeaderSubtitle}
          </p>
        </div>
      </div>

      {/* Input Section & Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
                {t.labPresetButtons}
              </label>
              <div className="space-y-1.5">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className="w-full text-start p-2.5 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 text-xs font-semibold text-slate-700 transition-all flex items-center justify-between"
                  >
                    <span>{p.title}</span>
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-1.5" htmlFor="lab-input">
                  {isAr ? 'نص الفحص المخبري أو قيم التحاليل' : 'Paste Lab Test Text / Biomarkers'}
                </label>
                <textarea
                  id="lab-input"
                  rows={7}
                  value={labText}
                  onChange={(e) => setLabText(e.target.value)}
                  placeholder={t.pasteLabPlaceholder}
                  className="w-full font-mono px-3.5 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-xs sm:text-sm text-slate-900 resize-none"
                  required
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  id="submit-lab-btn"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-linear-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-teal-600/20 disabled:opacity-60 transition-all cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t.analyzingLabText}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{t.analyzeLabButton}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLabText('');
                    setResult(null);
                    setError(null);
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                  title={t.resetButton}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Results Area */}
        <div className="lg:col-span-7 space-y-6">
          {!result && !isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
                <FlaskConical className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {isAr ? 'فهم تحاليلك الطبية بكل سهولة' : 'Decode Your Lab Reports with Confidence'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {isAr
                    ? 'اختر أحد نماذج الفحوصات الجاهزة أو الصق تقريرك. سنوضح لك معنى كل رقم ومدى قربه من المعدلات الطبيعية.'
                    : 'Select a sample panel or paste your actual blood work results. Tamenni will demystify each biomarker into plain, reassuring insights.'}
                </p>
              </div>
            </div>
          )}

          {isLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs animate-pulse">
              <div className="w-16 h-16 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center mx-auto">
                <FlaskConical className="w-8 h-8 animate-spin" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-800">
                  {isAr ? 'جاري مطابقة المعايير المرجعية وفهم النتائج...' : 'Interpreting clinical reference ranges & biomarker trends...'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? 'نترجم المصطلحات الطبية ونبسط دلالاتها السريرية' : 'Translating medical jargon into patient-centered guidance'}
                </p>
              </div>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fadeIn">
              {/* Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                      {isAr ? 'الملخص السريري الشامل' : 'Executive Lab Summary'}
                    </span>
                    <p className="text-sm text-slate-800 mt-1 leading-relaxed">
                      {result.summary}
                    </p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap border ${
                    result.overallHealthStatus === 'normal'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      : result.overallHealthStatus === 'attention_needed'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-rose-100 text-rose-800 border-rose-200'
                  }`}>
                    {result.overallHealthStatus === 'normal' 
                      ? (isAr ? 'مستويات طبيعية مستقرة' : 'Optimal / Stable') 
                      : (isAr ? 'تحتاج متابعة وتعديل نمط حياة' : 'Attention / Follow-up Suggested')}
                  </span>
                </div>

                {/* Biomarkers Table / Cards */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isAr ? 'المؤشرات الحيوية والمعدلات المرجعية' : 'Biomarkers & Reference Standards'}
                  </h4>
                  <div className="space-y-3">
                    {result.biomarkers?.map((bio, idx) => {
                      const badge = getStatusBadge(bio.status);
                      const Icon = badge.icon;
                      return (
                        <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-slate-900 text-sm">
                                {isAr && bio.arabicName ? bio.arabicName : bio.name}
                              </span>
                              <span className="text-xs text-slate-500 ml-2 mr-2 font-mono">
                                ({bio.value} {bio.unit})
                              </span>
                            </div>
                            <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                              <Icon className="w-3 h-3" />
                              <span>{badge.label}</span>
                            </span>
                          </div>

                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span className="font-semibold">{isAr ? 'المعدل الطبيعي:' : 'Reference Range:'}</span>
                            <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">{bio.referenceRange}</span>
                          </div>

                          <p className="text-xs text-slate-700 leading-relaxed">
                            {bio.clinicalSignificance || bio.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Key Findings */}
                {result.keyFindings && result.keyFindings.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      {t.keyFindingsTitle}
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {result.keyFindings.map((finding, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Dietary & Lifestyle Suggestions */}
                {result.dietaryRecommendations && result.dietaryRecommendations.length > 0 && (
                  <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
                    <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5 mb-2">
                      <Salad className="w-4 h-4 text-emerald-700" />
                      <span>{t.dietaryRecTitle}</span>
                    </h4>
                    <ul className="space-y-1 text-xs text-emerald-800">
                      {result.dietaryRecommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Questions for Doctor & Follow Up */}
                {result.questionsForDoctor && result.questionsForDoctor.length > 0 && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                      <HelpCircle className="w-4 h-4 text-teal-600" />
                      <span>{t.questionsTitle}</span>
                    </h4>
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

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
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
          )}
        </div>
      </div>
    </div>
  );
};
