// Core type definitions for the medication dose calculator

export type WeightUnit = 'kg' | 'lb';
export type AgeUnit = 'years' | 'months' | 'days';

export type PresentationType =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'suspension'
  | 'drops'
  | 'injection'
  | 'powder';

export type DoseFormulaType =
  | 'mg_per_kg'
  | 'mg_per_kg_per_day'
  | 'mg_per_m2'
  | 'fixed_dose'
  | 'custom';

export interface PatientData {
  weight: number;
  weightUnit: WeightUnit;
  age?: number;
  ageUnit?: AgeUnit;
}

export interface MedicationPresentation {
  type: PresentationType;
  concentration: number;
  concentrationUnit: string;
  volume?: number;
}

export interface DoseFormula {
  type: DoseFormulaType;
  value: number;
  frequency?: number;
  minDose?: number;
  maxDose?: number;
  maxSingleDose?: number;
  maxDailyDose?: number;
}

export interface Medication {
  id: string;
  name: string;
  activeIngredient: string;
  presentation: MedicationPresentation;
  doseFormula: DoseFormula;
  notes?: string;
  warnings?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AdministrationAmount {
  amount: number;
  unit: string;
  description: string;
}

export interface CalculatedDose {
  singleDose: number;
  singleDoseUnit: string;
  dailyDose: number;
  dailyDoseUnit: string;
  administrationAmount: AdministrationAmount;
  frequency: string;
}

export interface DoseCalculation {
  patientData: PatientData;
  medication: Medication;
  calculatedDose: CalculatedDose;
  warnings: string[];
  timestamp: Date;
}

export type CalculatorStep = 'patient' | 'medication' | 'result';

// ============================================================================
// HIGH-RISK MEDICATIONS - Re-export from specialized module
// ============================================================================
export * from './high-risk-medications';
