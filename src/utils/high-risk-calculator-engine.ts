/**
 * MOTOR DE CÁLCULO PARA MEDICAMENTOS DE ALTO RIESGO
 * Integra validaciones, cálculos y generación de resultados con explicaciones
 */

import type {
  HighRiskMedication,
  ExtendedPatientData,
  HighRiskCalculationResult,
  InsulinParameters,
  CriticalInfusionParameters,
  MedicationSafetyError,
} from '../types/high-risk-medications';

import {
  calculateCreatinineClearance,
  calculateInsulinDose,
  calculateCriticalInfusion,
  validateHardStops,
  adjustDoseForRenalFunction,
  roundDoseToSafeIncrement,
} from './high-risk-calculations';

/**
 * VALIDAR VARIABLES REQUERIDAS
 */
function validateRequiredVariables(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication
): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  const required = medication.requiredVariables;

  if (required.weight && !patientData.weight) {
    missing.push('Peso del paciente');
  }

  if (required.age && !patientData.age) {
    missing.push('Edad del paciente');
  }

  if (required.sex && !patientData.sex) {
    missing.push('Sexo del paciente');
  }

  if (required.serumCreatinine && !patientData.serumCreatinine) {
    missing.push('Creatinina sérica');
  }

  if (required.height && !patientData.height) {
    missing.push('Altura del paciente');
  }

  if (required.glucose && !patientData.glucose) {
    missing.push('Glucemia actual');
  }

  return { valid: missing.length === 0, missing };
}

/**
 * VERIFICAR CONTRAINDICACIONES
 */
function checkContraindications(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication
): string[] {
  const contraindications: string[] = [];

  if (!medication.contraindicationsCheck) {
    return contraindications;
  }

  for (const check of medication.contraindicationsCheck) {
    const value = patientData[check.parameter as keyof ExtendedPatientData] as number;

    if (!value) continue;

    // Evaluar condición (simplificado - en producción usar parser más robusto)
    if (check.condition.startsWith('>')) {
      const threshold = parseFloat(check.condition.substring(1));
      if (value > threshold) {
        contraindications.push(`⚠️ ${check.message}`);
      }
    } else if (check.condition.startsWith('<')) {
      const threshold = parseFloat(check.condition.substring(1));
      if (value < threshold) {
        contraindications.push(`⚠️ ${check.message}`);
      }
    }
  }

  return contraindications;
}

/**
 * CALCULAR MEDICAMENTO CON AJUSTE RENAL
 */
function calculateRenalAdjustedMedication(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication
): HighRiskCalculationResult {
  const calculationSteps: string[] = [];
  const safetyWarnings: string[] = [];

  // 1. Calcular aclaramiento de creatinina
  calculationSteps.push('════════════════════════════════════════');
  calculationSteps.push('PASO 1: EVALUACIÓN DE FUNCIÓN RENAL');
  calculationSteps.push('════════════════════════════════════════');

  const renalFunction = calculateCreatinineClearance(patientData);
  calculationSteps.push(...renalFunction.explanation);

  // 2. Calcular dosis base
  calculationSteps.push('');
  calculationSteps.push('════════════════════════════════════════');
  calculationSteps.push('PASO 2: CÁLCULO DE DOSIS BASE');
  calculationSteps.push('════════════════════════════════════════');

  const weightKg = patientData.weightUnit === 'lb'
    ? patientData.weight * 0.453592
    : patientData.weight;

  let baseDose = 0;
  const renalConfig = medication.renalAdjustment!;

  switch (renalConfig.baseFormula.type) {
    case 'mg_per_kg':
      baseDose = renalConfig.baseFormula.value * weightKg;
      calculationSteps.push(`Fórmula: ${renalConfig.baseFormula.value} mg/kg`);
      calculationSteps.push(`Cálculo: ${renalConfig.baseFormula.value} × ${weightKg.toFixed(1)} kg = ${baseDose.toFixed(1)} mg`);
      break;

    case 'mg_per_kg_per_day':
      const dailyDose = renalConfig.baseFormula.value * weightKg;
      baseDose = dailyDose / (renalConfig.baseFormula.frequency || 1);
      calculationSteps.push(`Fórmula: ${renalConfig.baseFormula.value} mg/kg/día`);
      calculationSteps.push(`Dosis diaria: ${renalConfig.baseFormula.value} × ${weightKg.toFixed(1)} = ${dailyDose.toFixed(1)} mg`);
      calculationSteps.push(`Dosis por toma: ${dailyDose.toFixed(1)} / ${renalConfig.baseFormula.frequency} = ${baseDose.toFixed(1)} mg`);
      break;

    case 'fixed_dose':
      baseDose = renalConfig.baseFormula.value;
      calculationSteps.push(`Dosis fija: ${baseDose} mg`);
      break;
  }

  calculationSteps.push(`✅ Dosis base calculada: ${baseDose.toFixed(1)} mg`);

  // 3. Ajustar por función renal
  calculationSteps.push('');
  calculationSteps.push('════════════════════════════════════════');
  calculationSteps.push('PASO 3: AJUSTE POR FUNCIÓN RENAL');
  calculationSteps.push('════════════════════════════════════════');

  const adjustment = adjustDoseForRenalFunction(baseDose, renalFunction.value, medication);
  calculationSteps.push(...adjustment.explanation);
  safetyWarnings.push(...adjustment.warnings);

  const finalDoseAmount = adjustment.adjustedDose;

  // 4. Verificar hard stops
  const singleDoseStop = validateHardStops(finalDoseAmount, 'max_single_dose', medication.hardStops);
  if (singleDoseStop) {
    return {
      success: false,
      hardStopViolated: {
        stop: singleDoseStop,
        calculatedValue: finalDoseAmount,
        isBlocked: true,
      },
      calculationSteps,
      safetyWarnings: [singleDoseStop.message, singleDoseStop.rationale],
      monitoringRequired: [],
      requiresPharmacistReview: true,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  // Calcular dosis diaria para verificar límite diario
  const frequency = renalConfig.baseFormula.frequency || 1;
  const dailyDose = finalDoseAmount * frequency;

  const dailyDoseStop = validateHardStops(dailyDose, 'max_daily_dose', medication.hardStops);
  if (dailyDoseStop) {
    return {
      success: false,
      hardStopViolated: {
        stop: dailyDoseStop,
        calculatedValue: dailyDose,
        isBlocked: true,
      },
      calculationSteps,
      safetyWarnings: [dailyDoseStop.message, dailyDoseStop.rationale],
      monitoringRequired: [],
      requiresPharmacistReview: true,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  // Verificar ClCr crítico
  const clcrStop = validateHardStops(renalFunction.value, 'critical_parameter', medication.hardStops);
  if (clcrStop) {
    safetyWarnings.push(clcrStop.message);
    safetyWarnings.push(clcrStop.rationale);
  }

  // 5. Resultado final
  calculationSteps.push('');
  calculationSteps.push('════════════════════════════════════════');
  calculationSteps.push('RESULTADO FINAL');
  calculationSteps.push('════════════════════════════════════════');

  // Buscar frecuencia ajustada
  const range = renalConfig.adjustmentRanges.find(
    r => renalFunction.value >= r.minClearance && renalFunction.value < r.maxClearance
  );

  const frequencyText = range?.frequencyAdjustment || `cada ${24 / frequency} horas`;

  calculationSteps.push(`💊 DOSIS: ${Math.round(finalDoseAmount)} mg`);
  calculationSteps.push(`⏰ FRECUENCIA: ${frequencyText}`);
  calculationSteps.push(`📊 DOSIS DIARIA TOTAL: ${Math.round(dailyDose)} mg`);

  return {
    success: true,
    renalFunction,
    finalDose: {
      amount: Math.round(finalDoseAmount),
      unit: 'mg',
      route: 'IV',
      frequency: frequencyText,
      administrationInstructions: `Administrar ${Math.round(finalDoseAmount)} mg por vía intravenosa ${frequencyText}`,
    },
    calculationSteps,
    safetyWarnings: [...safetyWarnings, ...medication.clinicalWarnings],
    monitoringRequired: medication.monitoringParameters,
    requiresPharmacistReview: renalFunction.category !== 'normal',
    requiresPhysicianConfirmation: renalFunction.value < 30,
    calculatedAt: new Date(),
  };
}

/**
 * CALCULAR DOSIS DE INSULINA
 */
function calculateInsulinMedication(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication,
  insulinParams: InsulinParameters
): HighRiskCalculationResult {
  const calculationSteps: string[] = [];
  const safetyWarnings: string[] = [];

  // Verificar hard stop de hipoglucemia
  const glucoseStop = validateHardStops(insulinParams.currentGlucose, 'critical_parameter', medication.hardStops);
  if (insulinParams.currentGlucose < medication.insulinConfig!.hypoglycemiaThreshold) {
    return {
      success: false,
      hardStopViolated: glucoseStop ? {
        stop: glucoseStop,
        calculatedValue: insulinParams.currentGlucose,
        isBlocked: true,
      } : undefined,
      calculationSteps: [
        '🚨 CONTRAINDICACIÓN ABSOLUTA',
        '',
        `Glucemia actual: ${insulinParams.currentGlucose} mg/dL`,
        `Umbral de hipoglucemia: ${medication.insulinConfig!.hypoglycemiaThreshold} mg/dL`,
        '',
        '❌ NO ADMINISTRAR INSULINA',
        '🚑 TRATAMIENTO DE HIPOGLUCEMIA:',
        '  • Consciente: 15-20g glucosa oral (jugo, tabletas)',
        '  • Inconsciente: Dextrosa 50% IV (25-50ml) o Glucagón 1mg IM',
        '  • Repetir glucemia en 15 minutos',
      ],
      safetyWarnings: ['🚨 HIPOGLUCEMIA - EMERGENCIA MÉDICA'],
      monitoringRequired: ['Glucemia cada 15 min hasta >100 mg/dL'],
      requiresPharmacistReview: false,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  // Calcular dosis de insulina
  const result = calculateInsulinDose(insulinParams, medication.insulinConfig!);
  calculationSteps.push(...result.explanation);
  safetyWarnings.push(...result.warnings);

  // Verificar hard stop de dosis máxima
  const doseStop = validateHardStops(result.totalDose, 'max_single_dose', medication.hardStops);
  if (doseStop) {
    return {
      success: false,
      hardStopViolated: {
        stop: doseStop,
        calculatedValue: result.totalDose,
        isBlocked: true,
      },
      insulinResult: result,
      calculationSteps,
      safetyWarnings: [
        doseStop.message,
        doseStop.rationale,
        '⚠️ Considerar:',
        '  • Revisar factor de sensibilidad',
        '  • Dividir dosis en múltiples inyecciones',
        '  • Consultar con endocrinología',
      ],
      monitoringRequired: medication.monitoringParameters,
      requiresPharmacistReview: true,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  return {
    success: true,
    insulinResult: result,
    finalDose: {
      amount: result.totalDose,
      unit: 'U',
      route: 'SC',
      administrationInstructions: `Administrar ${result.totalDose} unidades de insulina vía subcutánea`,
    },
    calculationSteps,
    safetyWarnings: [...safetyWarnings, ...medication.clinicalWarnings],
    monitoringRequired: medication.monitoringParameters,
    requiresPharmacistReview: result.totalDose > 15,
    requiresPhysicianConfirmation: result.totalDose > 20 || insulinParams.currentGlucose > 300,
    calculatedAt: new Date(),
  };
}

/**
 * CALCULAR INFUSIÓN CRÍTICA
 */
function calculateCriticalInfusionMedication(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication,
  infusionParams: CriticalInfusionParameters
): HighRiskCalculationResult {
  const calculationSteps: string[] = [];
  const safetyWarnings: string[] = [];

  // Calcular infusión
  const result = calculateCriticalInfusion(infusionParams);
  calculationSteps.push(...result.explanation);
  safetyWarnings.push(...result.warnings);

  // Verificar hard stops
  const rateStop = validateHardStops(infusionParams.doseMcgKgMin, 'max_rate', medication.hardStops);
  if (rateStop) {
    return {
      success: false,
      hardStopViolated: {
        stop: rateStop,
        calculatedValue: infusionParams.doseMcgKgMin,
        isBlocked: true,
      },
      infusionResult: result,
      calculationSteps,
      safetyWarnings: [rateStop.message, rateStop.rationale],
      monitoringRequired: medication.monitoringParameters,
      requiresPharmacistReview: true,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  const dailyStop = validateHardStops(result.totalDailyDoseMg, 'max_daily_dose', medication.hardStops);
  if (dailyStop) {
    safetyWarnings.push(dailyStop.message);
    safetyWarnings.push('⚠️ Titular a menor dosis efectiva');
  }

  return {
    success: true,
    infusionResult: result,
    finalDose: {
      amount: result.rateMLHour,
      unit: 'ml/h',
      route: 'IV',
      administrationInstructions: `Infusión continua a ${result.rateMLHour} ml/h (${infusionParams.doseMcgKgMin} mcg/kg/min)`,
    },
    calculationSteps,
    safetyWarnings: [...safetyWarnings, ...medication.clinicalWarnings],
    monitoringRequired: medication.monitoringParameters,
    requiresPharmacistReview: true,
    requiresPhysicianConfirmation: infusionParams.doseMcgKgMin > 1,
    calculatedAt: new Date(),
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════
 * FUNCIÓN PRINCIPAL - CALCULAR MEDICAMENTO DE ALTO RIESGO
 * ═══════════════════════════════════════════════════════════════════════
 */
export function calculateHighRiskMedication(
  medication: HighRiskMedication,
  patientData: ExtendedPatientData,
  additionalParams?: {
    insulinParams?: InsulinParameters;
    infusionParams?: CriticalInfusionParameters;
  }
): HighRiskCalculationResult {
  // 1. VALIDAR VARIABLES REQUERIDAS
  const validation = validateRequiredVariables(patientData, medication);
  if (!validation.valid) {
    throw new Error(`Datos insuficientes. Faltan: ${validation.missing.join(', ')}`);
  }

  // 2. VERIFICAR CONTRAINDICACIONES
  const contraindications = checkContraindications(patientData, medication);
  if (contraindications.length > 0) {
    return {
      success: false,
      calculationSteps: ['⚠️ CONTRAINDICACIONES DETECTADAS', '', ...contraindications],
      safetyWarnings: contraindications,
      monitoringRequired: [],
      requiresPharmacistReview: true,
      requiresPhysicianConfirmation: true,
      calculatedAt: new Date(),
    };
  }

  // 3. EJECUTAR CÁLCULO SEGÚN TIPO
  switch (medication.calculationType) {
    case 'renal_adjustment':
      return calculateRenalAdjustedMedication(patientData, medication);

    case 'dynamic_insulin':
      if (!additionalParams?.insulinParams) {
        throw new Error('Se requieren parámetros de insulina');
      }
      return calculateInsulinMedication(patientData, medication, additionalParams.insulinParams);

    case 'critical_infusion':
      if (!additionalParams?.infusionParams) {
        throw new Error('Se requieren parámetros de infusión');
      }
      return calculateCriticalInfusionMedication(patientData, medication, additionalParams.infusionParams);

    default:
      throw new Error(`Tipo de cálculo no implementado: ${medication.calculationType}`);
  }
}
