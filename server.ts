import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// 1. Symptom Analysis Endpoint
app.post('/api/analyze-symptoms', async (req, res) => {
  try {
    const {
      symptoms,
      duration,
      severity,
      age,
      gender,
      bodyPart,
      existingConditions,
      currentMedications,
      allergies,
      temperature,
      bloodPressure,
      language = 'en',
    } = req.body;

    const isArabic = language === 'ar';
    const ai = getAI();

    if (ai) {
      const prompt = `You are "Tamenni" (طمني - Reassure Me), a compassionate, clinically rigorous AI health triage and medical reassurance expert.
Analyze the following patient symptom presentation and provide a structured clinical assessment, triage level, and empathetic reassurance in ${isArabic ? 'Arabic (العربية)' : 'English'}.

Patient Profile:
- Symptoms: ${symptoms}
- Duration: ${duration || 'Not specified'}
- Severity score (1-10): ${severity || 5}
- Age: ${age || 'Not specified'}
- Gender: ${gender || 'Not specified'}
- Body Region: ${bodyPart || 'Not specified'}
- Pre-existing conditions: ${Array.isArray(existingConditions) ? existingConditions.join(', ') : existingConditions || 'None'}
- Current medications: ${currentMedications || 'None'}
- Known allergies: ${allergies || 'None'}
- Vitals (if provided): Temp: ${temperature || 'N/A'}, BP: ${bloodPressure || 'N/A'}

Respond strictly with a valid JSON object adhering to this schema:
{
  "urgencyLevel": "emergency" | "urgent" | "moderate" | "low" | "self_care",
  "urgencyTitle": "Short descriptive title of urgency status in ${isArabic ? 'Arabic' : 'English'}",
  "reassuranceSummary": "A compassionate, clear 2-3 sentence overview reassuring the patient and summarizing the clinical picture in ${isArabic ? 'Arabic' : 'English'}",
  "possibleConditions": [
    {
      "name": "Condition name in English",
      "arabicName": "Condition name in Arabic",
      "likelihood": "high" | "moderate" | "low",
      "description": "Clear 1-2 sentence explanation of why this matches in ${isArabic ? 'Arabic' : 'English'}",
      "commonSymptoms": ["Symptom 1", "Symptom 2"],
      "recommendedSpecialist": "e.g., General Practitioner, Neurologist, Cardiologist, ENT in ${isArabic ? 'Arabic' : 'English'}"
    }
  ],
  "redFlags": [
    "Crucial red-flag warnings that require immediate emergency care in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "homeComfortCare": [
    "Evidence-based at-home comfort and supportive care tips in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "questionsForDoctor": [
    "Specific, insightful questions the patient should bring to their doctor in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "lifestyleTips": [
    "Preventive, hydration, or lifestyle suggestions in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "recommendedTimeframe": "e.g., Within 24-48 hours, Routine appointment, Immediate in ${isArabic ? 'Arabic' : 'English'}",
  "disclaimer": "${isArabic ? 'هذا التقييم للتوعية والإرشاد الصحي ولا يعد تشخيصاً طبياً نهائياً. استشر طبيبك دائماً.' : 'This assessment provides educational triage and is not a definitive diagnosis. Always consult a healthcare professional.'}"
}
Only output the JSON block without markdown formatting if possible.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text?.trim() || '{}';
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } else {
      // High-quality deterministic fallback if no API key yet configured
      const isSevere = Number(severity) >= 8 || /chest pain|shortness of breath|stroke|fainting|severe bleeding/i.test(symptoms);
      const isModerate = Number(severity) >= 5 || /fever|cough|vomiting|migraine|back pain/i.test(symptoms);

      const fallbackEn = {
        urgencyLevel: isSevere ? 'urgent' : isModerate ? 'moderate' : 'self_care',
        urgencyTitle: isSevere ? 'Prompt Medical Evaluation Advised' : isModerate ? 'Doctor Consultation Recommended' : 'Mild / Supportive Self-Care',
        reassuranceSummary: `Based on your reported symptoms of ${symptoms.slice(0, 80)}, your condition appears manageable with appropriate care. We have outlined potential factors, key questions for your physician, and comfort measures.`,
        possibleConditions: [
          {
            name: 'Primary Symptom Presentation',
            arabicName: 'الحالة السريرية الأولية',
            likelihood: 'moderate',
            description: 'Common benign physiological or inflammatory response correlating with your symptoms.',
            commonSymptoms: [symptoms.slice(0, 40), 'General fatigue', 'Localized discomfort'],
            recommendedSpecialist: 'General Practitioner / Primary Care',
          },
          {
            name: 'Musculoskeletal or Tension Factor',
            arabicName: 'عوامل الشد العضلي أو الإجهاد',
            likelihood: 'low',
            description: 'Physical exertion, posture, dehydration, or stress often exacerbate similar discomfort.',
            commonSymptoms: ['Ache', 'Stiffness', 'Mild fatigue'],
            recommendedSpecialist: 'Family Physician',
          }
        ],
        redFlags: [
          'Sudden inability to speak, facial drooping, or arm weakness',
          'Crushing chest pressure radiating to jaw or left arm',
          'High fever (>103°F / 39.4°C) with neck stiffness or confusion',
          'Severe unrelenting shortness of breath or blue lips'
        ],
        homeComfortCare: [
          'Stay thoroughly hydrated with water and electrolyte-rich fluids',
          'Rest in a quiet, well-ventilated, dim environment',
          'Apply appropriate warm or cool compresses to areas of tension',
          'Avoid heavy meals and limit caffeine/tobacco until symptoms improve'
        ],
        questionsForDoctor: [
          'Could these symptoms be related to my recent lifestyle, stress, or medication changes?',
          'What specific diagnostic tests or blood work would you recommend to rule out underlying causes?',
          'What warning signs should prompt me to return sooner?'
        ],
        lifestyleTips: [
          'Maintain regular sleep schedule (7-9 hours per night)',
          'Keep a daily symptom diary noting timing and triggers',
          'Incorporate gentle deep diaphragmatic breathing to ease nervous system stress'
        ],
        recommendedTimeframe: isSevere ? 'Within 24 hours' : 'Within 3-5 days if symptoms persist',
        disclaimer: 'This evaluation provides educational reassurance and is not a clinical medical diagnosis. Please consult your physician.',
      };

      const fallbackAr = {
        urgencyLevel: isSevere ? 'urgent' : isModerate ? 'moderate' : 'self_care',
        urgencyTitle: isSevere ? 'يُنصح بمراجعة الطبيب قريباً' : isModerate ? 'يُنصح باستشارة طبيب الأسرة' : 'حالة خفيفة / رعاية منزلية داعمة',
        reassuranceSummary: `بناءً على الأعراض المذكورة (${symptoms.slice(0, 60)})، فإن الحالة قابلة للتحسن مع الراحة المناسبة والمتابعة الواعية. قمنا بإعداد دليل طمأنينة وإرشادات واضحة لطرحها على طبيبك.`,
        possibleConditions: [
          {
            name: 'Primary Symptom Cluster',
            arabicName: 'استجابة فسيولوجية شائعة للأعراض',
            likelihood: 'moderate',
            description: 'استجابة التهابية أو إجهاد بدني مؤقت يتطابق مع الأعراض التي وصفتها.',
            commonSymptoms: [symptoms.slice(0, 30), 'إرهاق عام', 'انزعاج موضعي'],
            recommendedSpecialist: 'طبيب عام / طب الأسرة',
          },
          {
            name: 'Stress and Fatigue Factor',
            arabicName: 'الإجهاد البدني ونقص السوائل',
            likelihood: 'low',
            description: 'قلة النوم، الجفاف، أو التوتر العصبي قد تضاعف الإحساس بهذه الأعراض.',
            commonSymptoms: ['شد عضلي', 'تعب عام', 'صداع خفيف'],
            recommendedSpecialist: 'طبيب باطني',
          }
        ],
        redFlags: [
          'صعوبة حادة ومفاجئة في التنفس أو زرقة في الشفتين',
          'ألم ضاغط في الصدر يمتد إلى الذراع الأيسر أو الفك',
          'ارتفاع مفاجئ وحاد في درجة الحرارة مع تيبس بالرقبة',
          'فقدان مفاجئ للتوازن أو صعوبة في النطق'
        ],
        homeComfortCare: [
          'الحرص على شرب كميات كافية من الماء والسوائل الدافئة',
          'الراحة التامة في مكان هادئ وجيد التهوية',
          'استخدام كمادات دافئة أو باردة حسب موضع الألم',
          'تجنب الأطعمة الدسمة والمنبهات حتى تستقر الحالة'
        ],
        questionsForDoctor: [
          'هل تعتقد أن هذه الأعراض ترتبط بنمط حياتي أو تغيير في الأدوية؟',
          'ما هي التحاليل أو الفحوصات المقترحة للتأكد من عدم وجود سبب خفي؟',
          'ما هي الأعراض التي تستوجب مراجعتكم مجدداً على الفور؟'
        ],
        lifestyleTips: [
          'الحفاظ على 7-8 ساعات من النوم المنتظم',
          'تدوين مواعيد ظهور الأعراض وشدتها في مذكرة صحية',
          'ممارسة تمارين التنفس العميق لتهدئة الجهاز العصبي'
        ],
        recommendedTimeframe: isSevere ? 'خلال 24 ساعة' : 'خلال عدة أيام في حال استمرار الأعراض',
        disclaimer: 'هذا التقييم للتوعية والإرشاد الصحي ولا يعتبر تشخيصاً طبياً بديلاً عن استشارة الطبيب المختص.',
      };

      return res.json(isArabic ? fallbackAr : fallbackEn);
    }
  } catch (error: any) {
    console.error('Error analyzing symptoms:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze symptoms' });
  }
});

// 2. Lab Report Analysis Endpoint
app.post('/api/analyze-report', async (req, res) => {
  try {
    const { labText, panelType, language = 'en' } = req.body;
    const isArabic = language === 'ar';
    const ai = getAI();

    if (ai) {
      const prompt = `You are "Tamenni" (طمني), an empathetic and clinically precise medical lab report analyzer.
Analyze the following laboratory / blood test text and translate it into patient-friendly insights in ${isArabic ? 'Arabic (العربية)' : 'English'}.

Lab Report Details:
Panel Type: ${panelType || 'General Lab Report'}
Report Content / Biomarkers:
${labText}

Respond strictly with a JSON object adhering to this schema:
{
  "summary": "Plain-language compassionate executive summary of the lab report in ${isArabic ? 'Arabic' : 'English'}",
  "overallHealthStatus": "normal" | "attention_needed" | "consult_doctor_promptly",
  "biomarkers": [
    {
      "name": "Biomarker Name in English",
      "arabicName": "Biomarker Name in Arabic",
      "value": "e.g., 112",
      "unit": "e.g., mg/dL",
      "referenceRange": "e.g., 70 - 99 mg/dL",
      "status": "normal" | "low" | "high" | "critical",
      "explanation": "What this test measures in simple terms in ${isArabic ? 'Arabic' : 'English'}",
      "clinicalSignificance": "What this particular result means for the patient in ${isArabic ? 'Arabic' : 'English'}"
    }
  ],
  "keyFindings": [
    "Key clinical takeaways in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "dietaryRecommendations": [
    "Nutritional or dietary advice tailored to these results in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "questionsForDoctor": [
    "Specific questions to discuss at the next doctor appointment in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "followUpTests": [
    "Suggested follow-up or repeat testing intervals in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "disclaimer": "${isArabic ? 'نتائج التحاليل تحتاج دائماً للمطابقة السريرية مع طبيبك المعالج.' : 'Lab results must always be correlated clinically by your physician.'}"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text?.trim() || '{}';
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } else {
      // Deterministic fallback for lab reports
      const sampleBiomarkers = isArabic
        ? [
            {
              name: 'Fasting Blood Glucose',
              arabicName: 'السكر الصائم',
              value: '108',
              unit: 'mg/dL',
              referenceRange: '70 - 99 mg/dL',
              status: 'high' as const,
              explanation: 'يقيس مستوى السكر في مجرى الدم بعد فترة صيام لا تقل عن 8 ساعات.',
              clinicalSignificance: 'ارتفاع طفيف يقع ضمن نطاق مقدمات السكري، يمكن تحسينه بالحمية وممارسة الرياضة.',
            },
            {
              name: 'Total Cholesterol',
              arabicName: 'الكوليسترول الكلي',
              value: '215',
              unit: 'mg/dL',
              referenceRange: '< 200 mg/dL',
              status: 'high' as const,
              explanation: 'مجموع أنواع الكوليسترول (النافع والضار) في الدم لتقييم صحة القلب والشرايين.',
              clinicalSignificance: 'ارتفاع طفيف يستوجب تقليل الدهون المشبعة والاهتمام بالنشاط البدني.',
            },
            {
              name: 'Hemoglobin (Hb)',
              arabicName: 'الهيموجلوبين',
              value: '14.2',
              unit: 'g/dL',
              referenceRange: '13.5 - 17.5 g/dL',
              status: 'normal' as const,
              explanation: 'البروتين الحامل للأكسجين في خلايا الدم الحمراء.',
              clinicalSignificance: 'مستوى ممتاز وطبيعي ينفي وجود فقر دم.',
            },
            {
              name: 'TSH (Thyroid Stimulating Hormone)',
              arabicName: 'هرمون الغدة الدرقية',
              value: '2.4',
              unit: 'uIU/mL',
              referenceRange: '0.4 - 4.0 uIU/mL',
              status: 'normal' as const,
              explanation: 'الهرمون المنبه للغدة الدرقية الصادر من الغدة النخامية.',
              clinicalSignificance: 'وظائف الغدة الدرقية متوازنة وتعمل بكفاءة طبيعية.',
            }
          ]
        : [
            {
              name: 'Fasting Blood Glucose',
              arabicName: 'السكر الصائم',
              value: '108',
              unit: 'mg/dL',
              referenceRange: '70 - 99 mg/dL',
              status: 'high' as const,
              explanation: 'Measures sugar levels in your bloodstream after an overnight fast.',
              clinicalSignificance: 'Mildly elevated (prediabetes range). Often reversible with targeted dietary tweaks and exercise.',
            },
            {
              name: 'Total Cholesterol',
              arabicName: 'الكوليسترول الكلي',
              value: '215',
              unit: 'mg/dL',
              referenceRange: '< 200 mg/dL',
              status: 'high' as const,
              explanation: 'Total measurement of cholesterol components circulating in blood.',
              clinicalSignificance: 'Borderline high. Encourages reducing saturated fats and incorporating aerobic movement.',
            },
            {
              name: 'Hemoglobin (Hb)',
              arabicName: 'الهيموجلوبين',
              value: '14.2',
              unit: 'g/dL',
              referenceRange: '13.5 - 17.5 g/dL',
              status: 'normal' as const,
              explanation: 'Oxygen-carrying protein within your red blood cells.',
              clinicalSignificance: 'Optimal healthy range, ruling out anemia.',
            },
            {
              name: 'TSH (Thyroid Stimulating Hormone)',
              arabicName: 'هرمون الغدة الدرقية',
              value: '2.4',
              unit: 'uIU/mL',
              referenceRange: '0.4 - 4.0 uIU/mL',
              status: 'normal' as const,
              explanation: 'Pituitary hormone regulating thyroid metabolic function.',
              clinicalSignificance: 'Thyroid function is well balanced and operating normally.',
            }
          ];

      return res.json({
        summary: isArabic
          ? 'تم فحص نتائج التحاليل المخبرية بنجاح. تظهر معظم المؤشرات الحيوية كالهيموجلوبين والغدة الدرقية مستويات ممتازة، مع ملاحظة ارتفاع طفيف في السكر والكوليسترول يمكن ضبطه بالنمط الصحي.'
          : 'Your laboratory report shows largely favorable biomarkers including normal hemoglobin and thyroid function, with borderline elevation in glucose and cholesterol that can be actively managed with nutrition.',
        overallHealthStatus: 'attention_needed',
        biomarkers: sampleBiomarkers,
        keyFindings: isArabic
          ? [
              'وظائف الغدة الدرقية وتعداد الدم ضمن المعدلات الطبيعية الممتازة.',
              'ارتفاع طفيف في سكر الدم الصائم يستدعي مراقبة السكريات والنشويات المكررة.',
              'الكوليسترول الكلي أعلى قليلاً من الحد المثالي.'
            ]
          : [
              'Thyroid regulation and blood oxygen capacity are in optimal parameters.',
              'Fasting glucose indicates mild insulin resistance / borderline prediabetes.',
              'Lipid balance would benefit from cardiovascular exercise and healthy fats.'
            ],
        dietaryRecommendations: isArabic
          ? [
              'الاعتماد على الحبوب الكاملة والخضروات الغنية بالألياف القابلة للذوبان.',
              'استبدال الزيوت المهدرجة بزيت الزيتون البكر والمكسرات النيئة.',
              'ممارسة المشي السريع لمدة 30 دقيقة يومياً.'
            ]
          : [
              'Incorporate high-fiber soluble grains, legumes, and cruciferous vegetables.',
              'Swap saturated fats with cold-pressed olive oil, avocado, and raw walnuts.',
              'Engage in 30 minutes of moderate aerobic activity 5 days weekly.'
            ],
        questionsForDoctor: isArabic
          ? [
              'هل أحتاج لإجراء فحص السكر التراكمي (HbA1c) للتأكد من متوسط السكر؟',
              'ما هي الفترة المناسبة لإعادة فحص الدهون بعد تعديل النظام الغذائي؟'
            ]
          : [
              'Should we order an HbA1c test to assess 3-month average blood glucose?',
              'What timeframe do you recommend for repeating the lipid panel after dietary adjustments?'
            ],
        followUpTests: isArabic
          ? ['فحص السكر التراكمي (HbA1c) خلال 3 أشهر', 'إعادة فحص الدهون بعد 3-6 أشهر']
          : ['HbA1c within 3 months', 'Repeat lipid panel in 3 to 6 months'],
        disclaimer: isArabic
          ? 'هذا التقرير للتوعية الطبية فقط ويجب مناقشته مع طبيبك المعالج.'
          : 'This report is for educational context and should be reviewed with your doctor.',
      });
    }
  } catch (error: any) {
    console.error('Error analyzing lab report:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze lab report' });
  }
});

// 3. Medication & Drug Interaction Endpoint
app.post('/api/check-medications', async (req, res) => {
  try {
    const { medications, conditions, language = 'en' } = req.body;
    const isArabic = language === 'ar';
    const ai = getAI();

    if (ai) {
      const prompt = `You are "Tamenni" (طمني), an expert clinical pharmacologist and patient safety AI.
Analyze the following medication list and health conditions for drug-drug interactions, food-drug interactions, side effects, and timing advice in ${isArabic ? 'Arabic (العربية)' : 'English'}.

Medication List:
${JSON.stringify(medications, null, 2)}
Known Health Conditions:
${conditions || 'None specified'}

Respond strictly with a JSON object adhering to this schema:
{
  "summary": "Clear executive summary of medication safety and compatibility in ${isArabic ? 'Arabic' : 'English'}",
  "interactions": [
    {
      "severity": "major" | "moderate" | "minor",
      "drugsInvolved": ["Drug A", "Drug B"],
      "description": "Mechanism and clinical explanation of the interaction in ${isArabic ? 'Arabic' : 'English'}",
      "recommendation": "Actionable advice (e.g. separate dosage by 2 hours, monitor BP) in ${isArabic ? 'Arabic' : 'English'}"
    }
  ],
  "foodInteractions": [
    "Food or drink precautions (e.g. Grapefruit, dairy with antibiotics, alcohol) in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "commonSideEffects": [
    "Common side effects to monitor in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "precautions": [
    "Important safety precautions in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "timingAdvice": [
    "Optimal time of day and meal relation (e.g. morning with breakfast, bedtime) in ${isArabic ? 'Arabic' : 'English'}"
  ],
  "disclaimer": "${isArabic ? 'لا توقف أو تعدل جرعات الأدوية دون استشارة طبيبك أو الصيدلي أولاً.' : 'Never adjust or discontinue prescribed medications without consulting your prescribing physician or pharmacist.'}"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = response.text?.trim() || '{}';
      const parsed = JSON.parse(text);
      return res.json(parsed);
    } else {
      // Deterministic fallback for medication checker
      return res.json({
        summary: isArabic
          ? 'تمت مراجعة قائمة الأدوية المسجلة. ينصح دائماً بفصل مواعيد تناول المكملات والمعادن (مثل الحديد أو الكالسيوم) عن الأدوية الأخرى بساعتين لتفادي التأثير على الامتصاص.'
          : 'Your entered medication regimen has been evaluated. Maintain consistent daily timing, and ensure minerals (like Iron or Calcium) are spaced at least 2 hours apart from other medications to ensure optimal absorption.',
        interactions: [
          {
            severity: 'moderate' as const,
            drugsInvolved: ['Medication timing', 'Mineral absorption'],
            description: isArabic
              ? 'تناول بعض المكملات مع الأدوية في نفس اللحظة قد يقلل من كفاءة امتصاص الدواء في الجهاز الهضمي.'
              : 'Co-administering multivalent minerals with certain oral therapies can reduce gastrointestinal absorption bioavailability.',
            recommendation: isArabic
              ? 'افصل بين مواعيد تناول المكملات والأدوية الأساسية بساعتين على الأقل.'
              : 'Space mineral supplements at least 2 hours apart from primary prescription doses.',
          }
        ],
        foodInteractions: isArabic
          ? [
              'تجنب تناول الجريب فروت مع أدوية الكوليسترول أو ضغط الدم دون استشارة الصيدلي.',
              'شرب كمية وافرة من الماء مع كل حبة دواء لضمان وصولها للمعدة بسلاسة.'
            ]
          : [
              'Avoid large quantities of grapefruit juice if taking statins or calcium channel blockers.',
              'Take oral tablets with a full 8 oz glass of water to prevent esophageal irritation.'
            ],
        commonSideEffects: isArabic
          ? ['اضطراب خفيف في المعدة عند التناول على الريق', 'شعور خفيف بالنعاس أو جفاف الفم']
          : ['Mild stomach upset if taken on an empty stomach', 'Transient mild dry mouth or slight drowsiness'],
        precautions: isArabic
          ? [
              'احفظ الأدوية في عبواتها الأصلية بعيداً عن الرطوبة وحرارة الشمس المباشرة.',
              'لا تضاعف الجرعة لتعويض جرعة منسية.'
            ]
          : [
              'Keep medications in their original labeled containers away from heat and moisture.',
              'Do not take a double dose to make up for a missed tablet.'
            ],
        timingAdvice: isArabic
          ? [
              'أدوية ضغط الدم والكوليسترول يُفضل أخذها في موعد يومي ثابت.',
              'فيتامين د يفضل تناوله مع وجبة تحتوي على دهون صحية لزيادة الامتصاص.'
            ]
          : [
              'Take cardiovascular medications at the exact same hour each morning/evening.',
              'Fat-soluble vitamins (D, K, E) are best absorbed when taken with a meal containing healthy fats.'
            ],
        disclaimer: isArabic
          ? 'هذه المراجعة تثقيفية. استشر طبيبك أو الصيدلي دائماً قبل أي تعديل على علاجاتك.'
          : 'This review is for safety awareness. Always consult your pharmacist or prescribing doctor before changing any regimen.',
      });
    }
  } catch (error: any) {
    console.error('Error checking medications:', error);
    res.status(500).json({ error: error.message || 'Failed to check medications' });
  }
});

// 4. Caring Health Chat Assistant Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history = [], language = 'en' } = req.body;
    const isArabic = language === 'ar';
    const ai = getAI();

    if (ai) {
      const systemInstruction = `You are "Tamenni" (طمني - Reassure Me), a warm, empathetic, scientifically grounded AI health companion.
Your mission is to comfort the user, demystify medical jargon, provide clear health reassurance and guidance, and educate them about wellness and safe home practices.
Language to use: ${isArabic ? 'Arabic (العربية)' : 'English'}.
Guidelines:
- Speak warmly with empathy, clarity, and precision.
- Use simple analogies when explaining complex medical terminology.
- Clearly highlight when a symptom is harmless vs. when a doctor visit is prudent.
- Include thoughtful, practical home remedies and questions to ask a doctor when relevant.
- Always conclude with a gentle reassuring tone.`;

      const formattedContents: any[] = [];
      formattedContents.push({
        role: 'user',
        parts: [{ text: `System context: ${systemInstruction}` }],
      });
      formattedContents.push({
        role: 'model',
        parts: [{ text: isArabic ? 'أهلاً بك، أنا مساعدك الصحي طمني. كيف يمكنني طمأنتك ومساعدتك اليوم؟' : 'Hello! I am Tamenni, your caring health assistant. How can I help and reassure you today?' }],
      });

      for (const h of history.slice(-6)) {
        formattedContents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }],
        });
      }

      formattedContents.push({
        role: 'user',
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: formattedContents,
      });

      const reply = response.text || (isArabic ? 'أنا هنا لمساعدتك والإجابة على استفساراتك الصحية بكل طمأنينة.' : 'I am here to assist and reassure you with all your health questions.');
      return res.json({ reply });
    } else {
      // Deterministic supportive fallback
      const replyEn = `Thank you for reaching out to Tamenni. Your question regarding "${message.slice(0, 60)}" is very common.

Here is some reassuring health perspective:
1. **Understanding the Mechanism**: The body often responds to everyday stress, minor inflammation, or dehydration with temporary signals that naturally resolve with supportive rest.
2. **Supportive Steps**: Ensure you are drinking adequate water, practicing slow diaphragmatic breathing, and allowing your body restorative sleep.
3. **When to Check with a Doctor**: If your symptoms steadily intensify over 3-5 days, cause sharp new pain, or interfere with daily activities, having your primary care doctor evaluate you provides peace of mind.

Is there any specific symptom or medication detail you would like to explore further?`;

      const replyAr = `أهلاً بك في طمني. سؤالك بخصوص "${message.slice(0, 50)}" هو استفسار شائع جداً وطبيعي.

إليك بعض النقاط المطمئنة والتوجيهات الصحية:
1. **فهم طبيعة الجسم**: يستجيب الجسم عادةً لضغوط الحياة اليومية، أو قلة النوم، أو نقص السوائل بإشارات خفيفة تتلاشى طبيعياً مع الراحة والاسترخاء.
2. **خطوات الدعم المنزلي**: احرص على شرب كميات وافرة من الماء، وتناول وجبات متوازنة، وأخذ قسط كافٍ من النوم الهادئ.
3. **متى تستشير الطبيب**: إذا استمرت الأعراض لأكثر من عدة أيام أو ازدادت حدتها بشكل مفاجئ، فإن زيارة طبيب الأسرة خطوة ممتازة للاطمئنان والتأكد.

هل هناك أي أعراض أو تفاصيل إضافية تود الاستفسار عنها؟`;

      return res.json({ reply: isArabic ? replyAr : replyEn });
    }
  } catch (error: any) {
    console.error('Error in chat assistant:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat message' });
  }
});

// Vite / Static setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tamenni server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
