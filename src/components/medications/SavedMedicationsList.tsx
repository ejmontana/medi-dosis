import React, { useState } from 'react';
import { useMedications } from '../../hooks/useMedications';
import { MedicationCard } from './MedicationCard';
import { Input, Card } from '../common';
import { LABELS } from '../../utils/constants';

export function SavedMedicationsList() {
  const { medications, isLoading, handleDelete, hasMedications } = useMedications();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMedications = medications.filter(
    (med) =>
      med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      med.activeIngredient.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <Card>
        <p className="text-center text-gray-600 py-8">Cargando medicamentos...</p>
      </Card>
    );
  }

  if (!hasMedications) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-gray-600 mb-2">{LABELS.NO_MEDICATIONS}</p>
          <p className="text-sm text-gray-500">
            Calcule una dosis y guarde el medicamento para verlo aquí.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {medications.length > 3 && (
        <Input
          type="text"
          placeholder="Buscar medicamento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      )}

      {filteredMedications.length === 0 && searchTerm && (
        <Card>
          <p className="text-center text-gray-600 py-8">
            No se encontraron medicamentos que coincidan con "{searchTerm}"
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMedications.map((medication) => (
          <MedicationCard
            key={medication.id}
            medication={medication}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <div className="text-center text-sm text-gray-500 mt-4">
        {filteredMedications.length} medicamento{filteredMedications.length !== 1 && 's'}{' '}
        {searchTerm && 'encontrado' + (filteredMedications.length !== 1 ? 's' : '')}
      </div>
    </div>
  );
}
