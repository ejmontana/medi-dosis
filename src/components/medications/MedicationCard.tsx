import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, ConfirmModal } from '../common';
import { LABELS } from '../../utils/constants';
import type { Medication } from '../../types';
import { useCalculatorStore } from '../../store/calculatorStore';

interface MedicationCardProps {
  medication: Medication;
  onDelete: (id: string) => void;
}

export function MedicationCard({ medication, onDelete }: MedicationCardProps) {
  const navigate = useNavigate();
  const { setMedication, goToStep } = useCalculatorStore();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleUse = () => {
    setMedication(medication);
    goToStep('medication');
    navigate('/');
  };

  const handleDelete = () => {
    onDelete(medication.id);
    setShowDeleteModal(false);
  };

  const getPresentationLabel = () => {
    const { type } = medication.presentation;
    switch (type) {
      case 'tablet':
        return LABELS.TABLET;
      case 'capsule':
        return LABELS.CAPSULE;
      case 'syrup':
        return LABELS.SYRUP;
      case 'suspension':
        return LABELS.SUSPENSION;
      case 'drops':
        return LABELS.DROPS;
      case 'injection':
        return LABELS.INJECTION;
      case 'powder':
        return LABELS.POWDER;
      default:
        return type;
    }
  };

  const getDoseTypeLabel = () => {
    const { type } = medication.doseFormula;
    switch (type) {
      case 'mg_per_kg':
        return LABELS.MG_PER_KG;
      case 'mg_per_kg_per_day':
        return LABELS.MG_PER_KG_PER_DAY;
      case 'mg_per_m2':
        return LABELS.MG_PER_M2;
      case 'fixed_dose':
        return LABELS.FIXED_DOSE;
      default:
        return type;
    }
  };

  return (
    <>
      <Card>
        <div className="space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {medication.name}
              </h3>
              <p className="text-sm text-gray-600">{medication.activeIngredient}</p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-3 space-y-2 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">{LABELS.PRESENTATION}:</span>
              <span className="font-medium">{getPresentationLabel()}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">{LABELS.CONCENTRATION}:</span>
              <span className="font-medium">
                {medication.presentation.concentration}{' '}
                {medication.presentation.concentrationUnit}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">{LABELS.DOSE_FORMULA}:</span>
              <span className="font-medium">{getDoseTypeLabel()}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <span className="text-gray-600">{LABELS.DOSE}:</span>
              <span className="font-medium">
                {medication.doseFormula.value}{' '}
                {medication.doseFormula.type === 'fixed_dose' ? 'mg' : getDoseTypeLabel()}
              </span>
            </div>

            {medication.doseFormula.frequency && (
              <div className="grid grid-cols-2 gap-2">
                <span className="text-gray-600">{LABELS.FREQUENCY}:</span>
                <span className="font-medium">
                  {medication.doseFormula.frequency} {LABELS.TIMES_PER_DAY}
                </span>
              </div>
            )}
          </div>

          {medication.notes && (
            <div className="border-t border-gray-200 pt-3">
              <p className="text-sm text-gray-600">
                <span className="font-medium">{LABELS.NOTES}:</span> {medication.notes}
              </p>
            </div>
          )}

          <div className="border-t border-gray-200 pt-3 flex gap-2">
            <Button size="sm" onClick={handleUse} fullWidth>
              Usar en Calculadora
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => setShowDeleteModal(true)}
            >
              {LABELS.DELETE}
            </Button>
          </div>
        </div>
      </Card>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title={`${LABELS.DELETE} ${LABELS.MEDICATION}`}
        message={`¿Está seguro que desea eliminar "${medication.name}"?`}
        confirmText={LABELS.DELETE}
        cancelText={LABELS.CANCEL}
        variant="danger"
      />
    </>
  );
}
