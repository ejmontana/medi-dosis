import { create } from 'zustand';
import type {
  PatientData,
  Medication,
  DoseCalculation,
  CalculatorStep,
} from '../types';
import { calculateDose } from '../utils/calculations';

interface CalculatorState {
  // State
  patientData: PatientData | null;
  medication: Medication | null;
  result: DoseCalculation | null;
  step: CalculatorStep;

  // Actions
  setPatientData: (data: PatientData) => void;
  setMedication: (med: Medication) => void;
  calculate: () => void;
  reset: () => void;
  goToStep: (step: CalculatorStep) => void;
}

export const useCalculatorStore = create<CalculatorState>((set, get) => ({
  // Initial state
  patientData: null,
  medication: null,
  result: null,
  step: 'patient',

  // Set patient data and move to medication step
  setPatientData: (data) => {
    set({ patientData: data, step: 'medication' });
  },

  // Set medication data
  setMedication: (med) => {
    set({ medication: med });
  },

  // Calculate dose and move to result step
  calculate: () => {
    const { patientData, medication } = get();

    if (!patientData || !medication) {
      console.error('Cannot calculate: missing patient data or medication');
      return;
    }

    const result = calculateDose(patientData, medication);
    set({ result, step: 'result' });
  },

  // Reset all state
  reset: () => {
    set({
      patientData: null,
      medication: null,
      result: null,
      step: 'patient',
    });
  },

  // Navigate to specific step
  goToStep: (step) => {
    set({ step });
  },
}));
