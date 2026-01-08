import { useCalculatorStore } from '../store/calculatorStore';
import type { PatientData, Medication } from '../types';

/**
 * Custom hook for calculator operations
 */
export function useCalculator() {
  const {
    patientData,
    medication,
    result,
    step,
    setPatientData,
    setMedication,
    calculate,
    reset,
    goToStep,
  } = useCalculatorStore();

  const handlePatientSubmit = (data: PatientData) => {
    setPatientData(data);
  };

  const handleMedicationSubmit = (med: Medication) => {
    setMedication(med);
    calculate();
  };

  const handleNewCalculation = () => {
    reset();
  };

  const canCalculate = patientData !== null && medication !== null;

  return {
    // State
    patientData,
    medication,
    result,
    step,
    canCalculate,

    // Actions
    handlePatientSubmit,
    handleMedicationSubmit,
    handleNewCalculation,
    goToStep,
    reset,
  };
}
