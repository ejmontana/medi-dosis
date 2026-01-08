// Spanish labels and constants for the application

export const LABELS = {
  // Patient Data
  PATIENT_DATA: 'Datos del Paciente',
  WEIGHT: 'Peso',
  AGE: 'Edad',
  OPTIONAL: 'Opcional',
  YEARS: 'años',
  MONTHS: 'meses',
  DAYS: 'días',

  // Medication
  MEDICATION: 'Medicamento',
  NAME: 'Nombre',
  ACTIVE_INGREDIENT: 'Principio Activo',
  PRESENTATION: 'Presentación',
  CONCENTRATION: 'Concentración',
  DOSE: 'Dosis',
  DOSE_FORMULA: 'Fórmula de Dosis',
  FREQUENCY: 'Frecuencia',
  NOTES: 'Notas',

  // Presentations
  TABLET: 'Tableta',
  CAPSULE: 'Cápsula',
  SYRUP: 'Jarabe',
  SUSPENSION: 'Suspensión',
  DROPS: 'Gotas',
  INJECTION: 'Inyección',
  POWDER: 'Polvo',

  // Dose Types
  MG_PER_KG: 'mg/kg',
  MG_PER_KG_PER_DAY: 'mg/kg/día',
  MG_PER_M2: 'mg/m²',
  FIXED_DOSE: 'Dosis fija',
  CUSTOM: 'Personalizada',

  // Units
  KG: 'kg',
  LB: 'lb',
  MG: 'mg',
  ML: 'ml',
  TABLETS: 'tabletas',
  CAPSULES: 'cápsulas',

  // Results
  CALCULATED_DOSE: 'Dosis Calculada',
  SINGLE_DOSE: 'Dosis por toma',
  DAILY_DOSE: 'Dosis diaria total',
  ADMINISTRATION: 'Administrar',
  TIMES_PER_DAY: 'veces al día',
  EVERY: 'cada',
  HOURS: 'horas',

  // Actions
  CALCULATE: 'Calcular',
  SAVE: 'Guardar',
  EDIT: 'Editar',
  DELETE: 'Eliminar',
  CANCEL: 'Cancelar',
  CONFIRM: 'Confirmar',
  NEXT: 'Siguiente',
  BACK: 'Volver',
  NEW_CALCULATION: 'Nuevo Cálculo',
  LOAD_MEDICATION: 'Cargar Medicamento',
  SAVED_MEDICATIONS: 'Medicamentos Guardados',
  ADD_MEDICATION: 'Agregar Medicamento',

  // Warnings
  WARNING: 'Advertencia',
  EXCEEDS_MAX: 'La dosis excede el máximo recomendado',
  BELOW_MIN: 'La dosis está por debajo del mínimo terapéutico',
  CONSULT_DOCTOR: 'Consulte con un médico antes de administrar',
  NO_MEDICATIONS: 'No hay medicamentos guardados',

  // Info
  DISCLAIMER:
    'Esta calculadora es una herramienta de apoyo. Siempre consulte con un profesional de la salud.',
  APP_TITLE: 'Calculadora de Dosis',
  CALCULATOR: 'Calculadora',
  INFO: 'Información',

  // Validation Errors
  REQUIRED_FIELD: 'Este campo es requerido',
  INVALID_NUMBER: 'Ingrese un número válido',
  INVALID_WEIGHT: 'El peso debe ser mayor a 0',
  INVALID_AGE: 'La edad debe ser mayor o igual a 0',
  INVALID_CONCENTRATION: 'La concentración debe ser mayor a 0',
  INVALID_DOSE: 'La dosis debe ser mayor a 0',
  INVALID_FREQUENCY: 'La frecuencia debe ser mayor a 0',
};

// Common medications templates (optional, can be used for quick setup)
export const COMMON_MEDICATIONS = [
  {
    name: 'Paracetamol (Acetaminofén)',
    activeIngredient: 'Paracetamol',
    presentations: [
      { type: 'syrup', concentration: 100, unit: 'mg/ml' },
      { type: 'tablet', concentration: 500, unit: 'mg' },
    ],
    typicalDose: 10,
    doseType: 'mg_per_kg',
    frequency: 3,
    maxSingleDose: 1000,
    maxDailyDose: 4000,
  },
  {
    name: 'Ibuprofeno',
    activeIngredient: 'Ibuprofeno',
    presentations: [
      { type: 'syrup', concentration: 100, unit: 'mg/5ml' },
      { type: 'tablet', concentration: 400, unit: 'mg' },
    ],
    typicalDose: 10,
    doseType: 'mg_per_kg',
    frequency: 3,
    maxSingleDose: 800,
    maxDailyDose: 2400,
  },
];

// Configuration constants
export const CONFIG = {
  WEIGHT_RANGE: { min: 0.5, max: 500 },
  AGE_RANGE: { min: 0, max: 150 },
  DOSE_DECIMAL_PLACES: 2,
  VOLUME_DECIMAL_PLACES: 1,
  DROPS_PER_ML: 20,
};

// Conversion constants
export const CONVERSIONS = {
  LB_TO_KG: 0.453592,
  KG_TO_LB: 2.20462,
};
