export type Language = 'en' | 'ar';

export type UrgencyLevel = 'emergency' | 'urgent' | 'moderate' | 'low' | 'self_care';

export interface SymptomAnalysisRequest {
  symptoms: string;
  duration: string;
  severity: number; // 1 to 10
  age: string;
  gender: string;
  bodyPart?: string;
  existingConditions: string[];
  currentMedications: string;
  allergies: string;
  temperature?: string;
  bloodPressure?: string;
  language: Language;
}

export interface PossibleCondition {
  name: string;
  arabicName?: string;
  likelihood: 'high' | 'moderate' | 'low';
  description: string;
  commonSymptoms: string[];
  recommendedSpecialist: string;
}

export interface SymptomAnalysisResponse {
  urgencyLevel: UrgencyLevel;
  urgencyTitle: string;
  reassuranceSummary: string;
  possibleConditions: PossibleCondition[];
  redFlags: string[];
  homeComfortCare: string[];
  questionsForDoctor: string[];
  lifestyleTips: string[];
  recommendedTimeframe: string;
  disclaimer: string;
}

export interface BiomarkerResult {
  name: string;
  arabicName?: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'normal' | 'low' | 'high' | 'critical';
  explanation: string;
  clinicalSignificance: string;
}

export interface LabAnalysisResponse {
  summary: string;
  overallHealthStatus: 'normal' | 'attention_needed' | 'consult_doctor_promptly';
  biomarkers: BiomarkerResult[];
  keyFindings: string[];
  dietaryRecommendations: string[];
  questionsForDoctor: string[];
  followUpTests: string[];
  disclaimer: string;
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
}

export interface DrugInteraction {
  severity: 'major' | 'moderate' | 'minor';
  drugsInvolved: string[];
  description: string;
  recommendation: string;
}

export interface MedicationAnalysisResponse {
  summary: string;
  interactions: DrugInteraction[];
  foodInteractions: string[];
  commonSideEffects: string[];
  precautions: string[];
  timingAdvice: string[];
  disclaimer: string;
}

export interface VitalLog {
  id: string;
  timestamp: string;
  type: 'blood_pressure' | 'heart_rate' | 'blood_sugar' | 'temperature' | 'oxygen' | 'weight' | 'pain_level';
  value: number | string;
  secondaryValue?: number; // for diastolic BP
  unit: string;
  notes?: string;
  status: 'normal' | 'warning' | 'critical';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
}
