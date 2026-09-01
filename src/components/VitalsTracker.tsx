import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Plus, 
  Heart, 
  Thermometer, 
  Droplet, 
  Percent, 
  Scale, 
  Flame, 
  Trash2, 
  Download, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { Language, VitalLog } from '../types';
import { translations } from '../translations';

interface VitalsTrackerProps {
  language: Language;
}

export const VitalsTracker: React.FC<VitalsTrackerProps> = ({ language }) => {
  const t = translations[language];
  const isAr = language === 'ar';

  const defaultVitals: VitalLog[] = [
    {
      id: 'v1',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      type: 'blood_pressure',
      value: 118,
      secondaryValue: 78,
      unit: 'mmHg',
      notes: isAr ? 'قراءة الصباح بعد الاستيقاظ' : 'Morning reading before coffee',
      status: 'normal',
    },
    {
      id: 'v2',
      timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
      type: 'blood_sugar',
      value: 95,
      unit: 'mg/dL',
      notes: isAr ? 'سكر صائم' : 'Fasting blood sugar',
      status: 'normal',
    },
    {
      id: 'v3',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      type: 'heart_rate',
      value: 72,
      unit: 'BPM',
      notes: isAr ? 'وقت الراحة' : 'Resting pulse',
      status: 'normal',
    },
    {
      id: 'v4',
      timestamp: new Date().toISOString(),
      type: 'oxygen',
      value: 98,
      unit: '%',
      notes: isAr ? 'تنفس مريح' : 'Normal breathing',
      status: 'normal',
    }
  ];

  const [vitals, setVitals] = useState<VitalLog[]>(() => {
    const saved = localStorage.getItem('tamenni_vitals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultVitals;
      }
    }
    return defaultVitals;
  });

  useEffect(() => {
    localStorage.setItem('tamenni_vitals', JSON.stringify(vitals));
  }, [vitals]);

  const [vitalType, setVitalType] = useState<VitalLog['type']>('blood_pressure');
  const [val1, setVal1] = useState('');
  const [val2, setVal2] = useState('');
  const [notes, setNotes] = useState('');

  const calculateStatus = (type: VitalLog['type'], v1: number, v2?: number): VitalLog['status'] => {
    if (type === 'blood_pressure') {
      if (v1 >= 140 || (v2 && v2 >= 90)) return 'critical';
      if (v1 >= 120 || (v2 && v2 >= 80)) return 'warning';
      return 'normal';
    }
    if (type === 'blood_sugar') {
      if (v1 >= 140 || v1 < 70) return 'critical';
      if (v1 >= 100) return 'warning';
      return 'normal';
    }
    if (type === 'heart_rate') {
      if (v1 > 100 || v1 < 50) return 'warning';
      return 'normal';
    }
    if (type === 'oxygen') {
      if (v1 < 92) return 'critical';
      if (v1 < 95) return 'warning';
      return 'normal';
    }
    if (type === 'temperature') {
      if (v1 >= 38.5 || v1 >= 101.3) return 'warning';
      return 'normal';
    }
    return 'normal';
  };

  const getUnitForType = (type: VitalLog['type']): string => {
    switch (type) {
      case 'blood_pressure': return 'mmHg';
      case 'heart_rate': return 'BPM';
      case 'blood_sugar': return 'mg/dL';
      case 'temperature': return '°C';
      case 'oxygen': return '%';
      case 'weight': return 'kg';
      case 'pain_level': return '/10';
    }
  };

  const handleAddVital = (e: React.FormEvent) => {
    e.preventDefault();
    const num1 = parseFloat(val1);
    if (isNaN(num1)) return;

    const num2 = val2 ? parseFloat(val2) : undefined;
    const status = calculateStatus(vitalType, num1, num2);

    const newEntry: VitalLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      type: vitalType,
      value: num1,
      secondaryValue: num2,
      unit: getUnitForType(vitalType),
      notes: notes.trim() || undefined,
      status,
    };

    setVitals([newEntry, ...vitals]);
    setVal1('');
    setVal2('');
    setNotes('');
  };

  const handleDelete = (id: string) => {
    setVitals(vitals.filter(v => v.id !== id));
  };

  const handleExport = () => {
    const csvContent = 'data:text/csv;charset=utf-8,' +
      ['Date,Type,Value,Unit,Status,Notes', ...vitals.map(v => 
        `"${new Date(v.timestamp).toLocaleString()}","${v.type}","${v.value}${v.secondaryValue ? '/' + v.secondaryValue : ''}","${v.unit}","${v.status}","${v.notes || ''}"`
      )].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tamenni_vitals_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getIconForType = (type: VitalLog['type']) => {
    switch (type) {
      case 'blood_pressure': return Activity;
      case 'heart_rate': return Heart;
      case 'blood_sugar': return Droplet;
      case 'temperature': return Thermometer;
      case 'oxygen': return Percent;
      case 'weight': return Scale;
      case 'pain_level': return Flame;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-semibold mb-3 border border-teal-400/30">
            <Activity className="w-3.5 h-3.5" />
            <span>{isAr ? 'سجل وتتبع المؤشرات الحيوية اليومية' : 'Personal Vitals Diary & Trend Monitor'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
            {t.vitalsHeaderTitle}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            {t.vitalsHeaderSubtitle}
          </p>
        </div>
      </div>

      {/* Grid: Log Form and History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Log Entry Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              <span>{t.recordVitalButton}</span>
            </h3>

            <form onSubmit={handleAddVital} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {t.vitalType}
                </label>
                <select
                  value={vitalType}
                  onChange={(e) => setVitalType(e.target.value as VitalLog['type'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500"
                >
                  {Object.entries(t.vitalTypes).map(([k, label]) => (
                    <option key={k} value={k}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {vitalType === 'blood_pressure' ? (isAr ? 'الانقباضي (العالي)' : 'Systolic') : t.readingValue}
                  </label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={val1}
                    onChange={(e) => setVal1(e.target.value)}
                    placeholder={vitalType === 'blood_pressure' ? '120' : vitalType === 'temperature' ? '37.0' : '90'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                {vitalType === 'blood_pressure' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {isAr ? 'الانبساطي (الواطي)' : 'Diastolic'}
                    </label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={val2}
                      onChange={(e) => setVal2(e.target.value)}
                      placeholder="80"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  {t.vitalNotes}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isAr ? 'مثال: بعد المشي 20 دقيقة، قبل الإفطار...' : 'e.g., Fasting, after morning workout...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-linear-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-teal-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t.saveVital}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Vitals History List & Quick Cards */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                <span>{t.vitalHistory}</span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
                </button>
                {vitals.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setVitals([])}
                    className="text-xs text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    {isAr ? 'مسح' : 'Clear'}
                  </button>
                )}
              </div>
            </div>

            {vitals.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs sm:text-sm">
                {isAr ? 'لا توجد قراءات مسجلة بعد. أضف أول قراءة لمتابعة صحتك.' : 'No vital entries yet. Add your first reading on the left.'}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {vitals.map((v) => {
                  const Icon = getIconForType(v.type);
                  return (
                    <div
                      key={v.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">
                              {t.vitalTypes[v.type]?.split(' (')[0] || v.type}
                            </span>
                            <span className="font-bold text-teal-700 text-sm font-mono">
                              {v.value}{v.secondaryValue ? `/${v.secondaryValue}` : ''} {v.unit}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {new Date(v.timestamp).toLocaleDateString()} {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {v.notes && <span className="text-slate-600 font-medium"> • {v.notes}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          v.status === 'critical'
                            ? 'bg-rose-100 text-rose-800'
                            : v.status === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {v.status === 'critical' 
                            ? (isAr ? 'مرتفع' : 'Critical') 
                            : v.status === 'warning' 
                            ? (isAr ? 'انتباه' : 'Elevated') 
                            : (isAr ? 'مثالي' : 'Normal')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(v.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
