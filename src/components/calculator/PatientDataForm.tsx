import React, { useState } from 'react';
import { Button, Input, Select, Card } from '../common';
import { LABELS } from '../../utils/constants';
import type { PatientData, WeightUnit, AgeUnit } from '../../types';

interface PatientDataFormProps {
  onSubmit: (data: PatientData) => void;
  initialData?: PatientData;
}

export function PatientDataForm({ onSubmit, initialData }: PatientDataFormProps) {
  const [weight, setWeight] = useState(initialData?.weight?.toString() || '');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    initialData?.weightUnit || 'kg'
  );
  const [age, setAge] = useState(initialData?.age?.toString() || '');
  const [ageUnit, setAgeUnit] = useState<AgeUnit>(initialData?.ageUnit || 'years');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const weightNum = parseFloat(weight);
    if (!weight || isNaN(weightNum) || weightNum <= 0) {
      newErrors.weight = LABELS.INVALID_WEIGHT;
    }

    if (age) {
      const ageNum = parseFloat(age);
      if (isNaN(ageNum) || ageNum < 0) {
        newErrors.age = LABELS.INVALID_AGE;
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

    const patientData: PatientData = {
      weight: parseFloat(weight),
      weightUnit,
      age: age ? parseFloat(age) : undefined,
      ageUnit: age ? ageUnit : undefined,
    };

    onSubmit(patientData);
  };

  return (
    <Card title={LABELS.PATIENT_DATA}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label={LABELS.WEIGHT}
              type="number"
              step="0.1"
              min="0"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              error={errors.weight}
              placeholder="Ej: 25"
              required
            />
          </div>
          <div>
            <Select
              label="Unidad"
              value={weightUnit}
              onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
              options={[
                { value: 'kg', label: LABELS.KG },
                { value: 'lb', label: LABELS.LB },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label={`${LABELS.AGE} (${LABELS.OPTIONAL})`}
              type="number"
              step="1"
              min="0"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              error={errors.age}
              placeholder="Ej: 5"
            />
          </div>
          <div>
            <Select
              label="Unidad"
              value={ageUnit}
              onChange={(e) => setAgeUnit(e.target.value as AgeUnit)}
              options={[
                { value: 'years', label: LABELS.YEARS },
                { value: 'months', label: LABELS.MONTHS },
                { value: 'days', label: LABELS.DAYS },
              ]}
              disabled={!age}
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" fullWidth>
            {LABELS.NEXT}
          </Button>
        </div>
      </form>
    </Card>
  );
}
