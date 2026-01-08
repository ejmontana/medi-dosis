import React from 'react';
import { useCalculator } from '../../hooks/useCalculator';
import { PatientDataForm } from './PatientDataForm';
import { MedicationForm } from './MedicationForm';
import { ResultDisplay } from './ResultDisplay';

interface DoseCalculatorProps {
  onSaveMedication?: (medication: any) => void;
  onLoadSavedMedication?: () => void;
}

export function DoseCalculator({
  onSaveMedication,
  onLoadSavedMedication,
}: DoseCalculatorProps) {
  const {
    patientData,
    medication,
    result,
    step,
    handlePatientSubmit,
    handleMedicationSubmit,
    handleNewCalculation,
    goToStep,
  } = useCalculator();

  const handleSaveMedication = () => {
    if (medication && onSaveMedication) {
      onSaveMedication(medication);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Step indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-center gap-2">
          <StepIndicator
            number={1}
            label="Paciente"
            active={step === 'patient'}
            completed={step === 'medication' || step === 'result'}
          />
          <div className="w-8 h-0.5 bg-gray-300" />
          <StepIndicator
            number={2}
            label="Medicamento"
            active={step === 'medication'}
            completed={step === 'result'}
          />
          <div className="w-8 h-0.5 bg-gray-300" />
          <StepIndicator
            number={3}
            label="Resultado"
            active={step === 'result'}
            completed={false}
          />
        </div>
      </div>

      {/* Current step content */}
      {step === 'patient' && (
        <PatientDataForm
          onSubmit={handlePatientSubmit}
          initialData={patientData || undefined}
        />
      )}

      {step === 'medication' && (
        <MedicationForm
          onSubmit={handleMedicationSubmit}
          onBack={() => goToStep('patient')}
          onLoadSaved={onLoadSavedMedication}
          initialData={medication || undefined}
        />
      )}

      {step === 'result' && result && (
        <ResultDisplay
          result={result}
          onNewCalculation={handleNewCalculation}
          onSaveMedication={onSaveMedication ? handleSaveMedication : undefined}
        />
      )}
    </div>
  );
}

interface StepIndicatorProps {
  number: number;
  label: string;
  active: boolean;
  completed: boolean;
}

function StepIndicator({ number, label, active, completed }: StepIndicatorProps) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`
          w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm
          ${
            active
              ? 'bg-primary-600 text-white'
              : completed
              ? 'bg-medical-success text-white'
              : 'bg-gray-300 text-gray-600'
          }
        `}
      >
        {completed ? '✓' : number}
      </div>
      <span
        className={`text-xs mt-1 ${
          active ? 'text-primary-600 font-medium' : 'text-gray-500'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
