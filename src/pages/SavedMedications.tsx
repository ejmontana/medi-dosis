import React from 'react';
import { SavedMedicationsList } from '../components/medications';
import { LABELS } from '../utils/constants';

export function SavedMedications() {
  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {LABELS.SAVED_MEDICATIONS}
      </h2>

      <SavedMedicationsList />
    </div>
  );
}
