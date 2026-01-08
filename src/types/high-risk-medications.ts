/**
 * TIPOS PARA MEDICAMENTOS DE ALTO RIESGO
 * Sistema de cálculo con validaciones críticas de seguridad
 */

// Tipos de cálculo complejo
export type ComplexCalculationType =
  | 'renal_adjustment'      // Ajuste según función renal
  | 'dynamic_insulin'       // Insulina con corrección por glucemia
  | 'critical_infusion'     // Infusiones en mcg/kg/min
  | 'weight_based_strict';  // Dosis estricta por peso con límites críticos

// Resultado del aclaramiento de creatinina
export interface CreatinineClearance {
  value: number;            // ml/min
  formula: string;          // Fórmula utilizada (Cockcroft-Gault)
  category: 'normal' | 'mild' | 'moderate' | 'severe' | 'dialysis';
  explanation: string[];    // Paso a paso del cálculo
}

// Rango de función renal para ajuste de dosis
export interface RenalDoseRange {
  minClearance: number;     // ml/min (límite inferior)
  maxClearance: number;     // ml/min (límite superior)
  doseAdjustment: number;   // Porcentaje de dosis o valor específico
  frequencyAdjustment?: string; // Cambio en frecuencia (ej. "cada 12h" → "cada 24h")
  warning?: string;         // Advertencia específica para este rango
}

// Parámetros para insulina
export interface InsulinParameters {
  currentGlucose: number;      // mg/dL
  targetGlucose: number;       // mg/dL
  sensitivityFactor: number;   // Cuánto baja 1U de insulina (mg/dL)
  carbRatio?: number;          // Gramos de CHO por 1U (para dosis de alimentos)
  carbsToEat?: number;         // Gramos de carbohidratos a consumir
}

// Resultado del cálculo de insulina
export interface InsulinDoseResult {
  correctionDose: number;      // Unidades para corregir hiperglucemia
  mealDose: number;            // Unidades para cubrir carbohidratos
  totalDose: number;           // Dosis total recomendada
  explanation: string[];       // Explicación paso a paso
  warnings: string[];          // Advertencias de seguridad
}

// Parámetros para infusión crítica
export interface CriticalInfusionParameters {
  patientWeightKg: number;
  doseMcgKgMin: number;        // Dosis deseada en mcg/kg/min
  concentrationMgMl: number;   // Concentración de la solución (mg/ml)
  volumeMl: number;            // Volumen total de la mezcla
  drugAmountMg: number;        // Cantidad de fármaco en la mezcla
}

// Resultado de infusión crítica
export interface CriticalInfusionResult {
  rateMLHour: number;          // Velocidad en ml/h
  rateMcgMin: number;          // Dosis total en mcg/min
  rateMcgKgMin: number;        // Dosis en mcg/kg/min (verificación)
  totalDailyDoseMg: number;    // Dosis total en 24h
  explanation: string[];       // Paso a paso
  warnings: string[];          // Advertencias
}

// Hard Stop - Bloqueo absoluto de seguridad
export interface HardStop {
  type: 'max_single_dose' | 'max_daily_dose' | 'max_rate' | 'critical_parameter';
  value: number;
  unit: string;
  message: string;             // Mensaje de error al usuario
  rationale: string;           // Justificación médica
}

// Variables requeridas según tipo de medicamento
export interface RequiredVariables {
  weight: boolean;
  age: boolean;
  sex?: boolean;
  serumCreatinine?: boolean;   // mg/dL
  glucose?: boolean;           // mg/dL
  height?: boolean;            // cm
  custom?: {
    name: string;
    unit: string;
    validation: {
      min: number;
      max: number;
    };
  }[];
}

// Datos adicionales del paciente para cálculos complejos
export interface ExtendedPatientData {
  weight: number;
  weightUnit: 'kg' | 'lb';
  age?: number;
  ageUnit?: 'years' | 'months' | 'days';
  sex?: 'male' | 'female';
  serumCreatinine?: number;    // mg/dL
  height?: number;             // cm
  glucose?: number;            // mg/dL (para insulina)
  customParameters?: Record<string, number>;
}

// Medicamento de alto riesgo (extiende el tipo base)
export interface HighRiskMedication {
  id: string;
  name: string;
  activeIngredient: string;
  riskLevel: 'high' | 'critical';

  // Tipo de cálculo complejo
  calculationType: ComplexCalculationType;

  // Variables requeridas
  requiredVariables: RequiredVariables;

  // Hard stops - límites absolutos
  hardStops: HardStop[];

  // Configuración específica según tipo
  renalAdjustment?: {
    baseFormula: {
      type: 'mg_per_kg' | 'mg_per_kg_per_day' | 'fixed_dose';
      value: number;
      frequency?: number;
    };
    adjustmentRanges: RenalDoseRange[];
    requiresMonitoring: string[];  // Ej. ["Creatinina", "Función renal"]
  };

  insulinConfig?: {
    defaultSensitivityFactor: number;    // mg/dL por unidad
    defaultTargetGlucose: number;        // mg/dL
    defaultCarbRatio: number;            // g CHO por unidad
    hypoglycemiaThreshold: number;       // mg/dL
    severeHyperglycemiaThreshold: number; // mg/dL
  };

  criticalInfusionConfig?: {
    usualDoseRange: {
      min: number;    // mcg/kg/min
      max: number;    // mcg/kg/min
    };
    standardConcentration: {
      drugAmountMg: number;
      volumeMl: number;
    };
    titrationIncrements: number;  // mcg/kg/min
  };

  // Presentación estándar
  standardPresentation: {
    type: string;
    concentration: number;
    concentrationUnit: string;
    volume?: number;
  };

  // Advertencias y monitoreo
  clinicalWarnings: string[];
  monitoringParameters: string[];

  // Contraindicaciones absolutas
  contraindicationsCheck?: {
    parameter: string;
    condition: string;
    message: string;
  }[];

  // Referencias clínicas
  references?: string[];

  createdAt: Date;
  updatedAt: Date;
}

// Resultado del cálculo de medicamento de alto riesgo
export interface HighRiskCalculationResult {
  success: boolean;

  // Si hay hard stop violado
  hardStopViolated?: {
    stop: HardStop;
    calculatedValue: number;
    isBlocked: true;
  };

  // Cálculo de función renal (si aplica)
  renalFunction?: CreatinineClearance;

  // Resultado de insulina (si aplica)
  insulinResult?: InsulinDoseResult;

  // Resultado de infusión crítica (si aplica)
  infusionResult?: CriticalInfusionResult;

  // Dosis calculada final
  finalDose?: {
    amount: number;
    unit: string;
    route: string;
    frequency?: string;
    administrationInstructions: string;
  };

  // Explicación completa del cálculo
  calculationSteps: string[];

  // Advertencias de seguridad
  safetyWarnings: string[];

  // Parámetros a monitorear
  monitoringRequired: string[];

  // Validación requerida
  requiresPharmacistReview: boolean;
  requiresPhysicianConfirmation: boolean;

  // Timestamp
  calculatedAt: Date;
}

// Errores específicos de validación
export class MedicationSafetyError extends Error {
  constructor(
    message: string,
    public code: 'HARD_STOP' | 'MISSING_PARAMETER' | 'INVALID_RANGE' | 'CONTRAINDICATION',
    public details?: any
  ) {
    super(message);
    this.name = 'MedicationSafetyError';
  }
}
