import React, { useState } from 'react';
import { Button, Input, Select, Card } from '../common';
import { LABELS } from '../../utils/constants';
import type { Medication, PresentationType, DoseFormulaType } from '../../types';

interface MedicationFormProps {
  onSubmit: (medication: Medication) => void;
  onBack: () => void;
  onLoadSaved?: () => void;
  initialData?: Medication;
}

export function MedicationForm({
  onSubmit,
  onBack,
  onLoadSaved,
  initialData,
}: MedicationFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [activeIngredient, setActiveIngredient] = useState(
    initialData?.activeIngredient || ''
  );
  const [presentationType, setPresentationType] = useState<PresentationType>(
    initialData?.presentation.type || 'tablet'
  );
  const [concentration, setConcentration] = useState(
    initialData?.presentation.concentration?.toString() || ''
  );
  const [concentrationUnit, setConcentrationUnit] = useState(
    initialData?.presentation.concentrationUnit || 'mg'
  );
  const [doseType, setDoseType] = useState<DoseFormulaType>(
    initialData?.doseFormula.type || 'mg_per_kg'
  );
  const [doseValue, setDoseValue] = useState(
    initialData?.doseFormula.value?.toString() || ''
  );
  const [frequency, setFrequency] = useState(
    initialData?.doseFormula.frequency?.toString() || ''
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = LABELS.REQUIRED_FIELD;
    }

    if (!activeIngredient.trim()) {
      newErrors.activeIngredient = LABELS.REQUIRED_FIELD;
    }

    const concentrationNum = parseFloat(concentration);
    if (!concentration || isNaN(concentrationNum) || concentrationNum <= 0) {
      newErrors.concentration = LABELS.INVALID_CONCENTRATION;
    }

    const doseNum = parseFloat(doseValue);
    if (!doseValue || isNaN(doseNum) || doseNum <= 0) {
      newErrors.doseValue = LABELS.INVALID_DOSE;
    }

    if (frequency) {
      const freqNum = parseFloat(frequency);
      if (isNaN(freqNum) || freqNum <= 0) {
        newErrors.frequency = LABELS.INVALID_FREQUENCY;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const medication: Medication = {
      id: initialData?.id || crypto.randomUUID(),
      name,
      activeIngredient,
      presentation: {
        type: presentationType,
        concentration: parseFloat(concentration),
        concentrationUnit,
      },
      doseFormula: {
        type: doseType,
        value: parseFloat(doseValue),
        frequency: frequency ? parseFloat(frequency) : undefined,
      },
      createdAt: initialData?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    onSubmit(medication);
  };

  const presentationOptions = [
    { value: 'tablet', label: LABELS.TABLET },
    { value: 'capsule', label: LABELS.CAPSULE },
    { value: 'syrup', label: LABELS.SYRUP },
    { value: 'suspension', label: LABELS.SUSPENSION },
    { value: 'drops', label: LABELS.DROPS },
    { value: 'injection', label: LABELS.INJECTION },
    { value: 'powder', label: LABELS.POWDER },
  ];

  const doseTypeOptions = [
    { value: 'mg_per_kg', label: LABELS.MG_PER_KG },
    { value: 'mg_per_kg_per_day', label: LABELS.MG_PER_KG_PER_DAY },
    { value: 'fixed_dose', label: LABELS.FIXED_DOSE },
  ];

  return (
    <Card title={LABELS.MEDICATION}>
      {onLoadSaved && (
        <div className="mb-4">
          <Button variant="secondary" size="sm" onClick={onLoadSaved} fullWidth>
            {LABELS.LOAD_MEDICATION}
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={LABELS.NAME}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          placeholder="Ej: Paracetamol"
          required
        />

        <Input
          label={LABELS.ACTIVE_INGREDIENT}
          type="text"
          value={activeIngredient}
          onChange={(e) => setActiveIngredient(e.target.value)}
          error={errors.activeIngredient}
          placeholder="Ej: Acetaminofén"
          required
        />

        <Select
          label={LABELS.PRESENTATION}
          value={presentationType}
          onChange={(e) => setPresentationType(e.target.value as PresentationType)}
          options={presentationOptions}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={LABELS.CONCENTRATION}
            type="number"
            step="0.01"
            min="0"
            value={concentration}
            onChange={(e) => setConcentration(e.target.value)}
            error={errors.concentration}
            placeholder="Ej: 500"
            required
          />
          <Input
            label="Unidad"
            type="text"
            value={concentrationUnit}
            onChange={(e) => setConcentrationUnit(e.target.value)}
            placeholder="Ej: mg, mg/ml"
            required
          />
        </div>

        <Select
          label={LABELS.DOSE_FORMULA}
          value={doseType}
          onChange={(e) => setDoseType(e.target.value as DoseFormulaType)}
          options={doseTypeOptions}
        />

        <Input
          label={`${LABELS.DOSE} (${doseType === 'mg_per_kg' || doseType === 'mg_per_kg_per_day' ? 'mg/kg' : 'mg'})`}
          type="number"
          step="0.1"
          min="0"
          value={doseValue}
          onChange={(e) => setDoseValue(e.target.value)}
          error={errors.doseValue}
          placeholder="Ej: 10"
          required
        />

        <Input
          label={`${LABELS.FREQUENCY} (${LABELS.TIMES_PER_DAY})`}
          type="number"
          step="1"
          min="1"
          max="24"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          error={errors.frequency}
          placeholder="Ej: 3"
          helpText="Dejar vacío para dosis única"
        />

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onBack} fullWidth>
            {LABELS.BACK}
          </Button>
          <Button type="submit" fullWidth>
            {LABELS.CALCULATE}
          </Button>
        </div>
      </form>
    </Card>
  );
}
