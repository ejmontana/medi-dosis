import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DoseCalculator } from '../components/calculator';
import { useMedicationsStore } from '../store/medicationsStore';
import { Modal, Button } from '../components/common';
import { LABELS } from '../utils/constants';
import type { Medication } from '../types';

export function Calculator() {
  const navigate = useNavigate();
  const { addMedication } = useMedicationsStore();
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [medicationToSave, setMedicationToSave] = useState<Medication | null>(null);

  const handleSaveMedication = (medication: Medication) => {
    setMedicationToSave(medication);
    setShowSaveModal(true);
  };

  const confirmSave = async () => {
    if (medicationToSave) {
      try {
        await addMedication(medicationToSave);
        setShowSaveModal(false);
        setMedicationToSave(null);
      } catch (error) {
        console.error('Error saving medication:', error);
      }
    }
  };

  const handleLoadSavedMedication = () => {
    navigate('/saved-medications');
  };

  return (
    <>
      <DoseCalculator
        onSaveMedication={handleSaveMedication}
        onLoadSavedMedication={handleLoadSavedMedication}
      />

      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title={`${LABELS.SAVE} ${LABELS.MEDICATION}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowSaveModal(false)}>
              {LABELS.CANCEL}
            </Button>
            <Button onClick={confirmSave}>{LABELS.SAVE}</Button>
          </>
        }
      >
        <p className="text-gray-700">
          ¿Desea guardar este medicamento para usarlo en futuros cálculos?
        </p>
        {medicationToSave && (
          <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
            <p className="font-medium">{medicationToSave.name}</p>
            <p className="text-sm text-gray-600">
              {medicationToSave.activeIngredient}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
