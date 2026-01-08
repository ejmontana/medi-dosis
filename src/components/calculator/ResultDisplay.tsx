import React from 'react';
import { Button, Card } from '../common';
import { LABELS } from '../../utils/constants';
import type { DoseCalculation } from '../../types';
import { getWeightInKg } from '../../utils/calculations';

interface ResultDisplayProps {
  result: DoseCalculation;
  onNewCalculation: () => void;
  onSaveMedication?: () => void;
}

export function ResultDisplay({
  result,
  onNewCalculation,
  onSaveMedication,
}: ResultDisplayProps) {
  const { patientData, medication, calculatedDose, warnings } = result;
  const weightKg = getWeightInKg(patientData);

  return (
    <div className="space-y-4">
      {/* Main result card - most prominent */}
      <Card className="bg-primary-50 border-primary-300">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-900 mb-2">
            {LABELS.CALCULATED_DOSE}
          </h2>
          <div className="text-4xl font-bold text-primary-600 my-4">
            {calculatedDose.administrationAmount.description}
          </div>
          {calculatedDose.frequency && (
            <p className="text-xl text-gray-700 font-medium">
              {calculatedDose.frequency}
            </p>
          )}
        </div>
      </Card>

      {/* Warnings if any */}
      {warnings.length > 0 && (
        <Card className="bg-medical-warning bg-opacity-10 border-medical-warning">
          <div className="space-y-2">
            {warnings.map((warning, index) => (
              <p key={index} className="text-medical-warning font-medium">
                ⚠️ {warning}
              </p>
            ))}
          </div>
        </Card>
      )}

      {/* Patient summary */}
      <Card title="Resumen del Paciente" padding="md">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <span className="text-gray-600">{LABELS.WEIGHT}:</span>
          <span className="font-medium">
            {patientData.weight} {patientData.weightUnit}
            {patientData.weightUnit !== 'kg' && ` (${weightKg.toFixed(1)} kg)`}
          </span>
          {patientData.age && (
            <>
              <span className="text-gray-600">{LABELS.AGE}:</span>
              <span className="font-medium">
                {patientData.age}{' '}
                {patientData.ageUnit === 'years'
                  ? LABELS.YEARS
                  : patientData.ageUnit === 'months'
                  ? LABELS.MONTHS
                  : LABELS.DAYS}
              </span>
            </>
          )}
        </div>
      </Card>

      {/* Medication summary */}
      <Card title="Resumen del Medicamento" padding="md">
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.NAME}:</span>
            <span className="font-medium">{medication.name}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.ACTIVE_INGREDIENT}:</span>
            <span className="font-medium">{medication.activeIngredient}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.PRESENTATION}:</span>
            <span className="font-medium">
              {medication.presentation.type === 'tablet' && LABELS.TABLET}
              {medication.presentation.type === 'capsule' && LABELS.CAPSULE}
              {medication.presentation.type === 'syrup' && LABELS.SYRUP}
              {medication.presentation.type === 'suspension' && LABELS.SUSPENSION}
              {medication.presentation.type === 'drops' && LABELS.DROPS}
              {medication.presentation.type === 'injection' && LABELS.INJECTION}
              {medication.presentation.type === 'powder' && LABELS.POWDER}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.CONCENTRATION}:</span>
            <span className="font-medium">
              {medication.presentation.concentration}{' '}
              {medication.presentation.concentrationUnit}
            </span>
          </div>
        </div>
      </Card>

      {/* Dose details */}
      <Card title="Detalles de la Dosis" padding="md">
        <div className="space-y-2 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.SINGLE_DOSE}:</span>
            <span className="font-medium">
              {calculatedDose.singleDose} {calculatedDose.singleDoseUnit}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-600">{LABELS.DAILY_DOSE}:</span>
            <span className="font-medium">
              {calculatedDose.dailyDose} {calculatedDose.dailyDoseUnit}
            </span>
          </div>
        </div>
      </Card>

      {/* Disclaimer */}
      <div className="bg-gray-100 rounded-lg p-3 text-sm text-gray-600 border border-gray-300">
        ℹ️ {LABELS.DISCLAIMER}
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {onSaveMedication && (
          <Button variant="secondary" onClick={onSaveMedication}>
            {LABELS.SAVE} {LABELS.MEDICATION}
          </Button>
        )}
        <Button onClick={onNewCalculation}>{LABELS.NEW_CALCULATION}</Button>
      </div>
    </div>
  );
}
