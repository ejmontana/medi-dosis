import type {
  PatientData,
  Medication,
  CalculatedDose,
  DoseCalculation,
  AdministrationAmount,
} from '../types';
import { CONFIG, CONVERSIONS, LABELS } from './constants';

/**
 * Convert weight from one unit to another
 */
export function convertWeight(
  weight: number,
  from: 'kg' | 'lb',
  to: 'kg' | 'lb'
): number {
  if (from === to) return weight;
  return from === 'lb' ? weight * CONVERSIONS.LB_TO_KG : weight * CONVERSIONS.KG_TO_LB;
}

/**
 * Get weight in kilograms
 */
export function getWeightInKg(patientData: PatientData): number {
  return convertWeight(patientData.weight, patientData.weightUnit, 'kg');
}

/**
 * Calculate mg/kg dose
 */
export function calculateMgPerKg(weightKg: number, dosePerKg: number): number {
  return weightKg * dosePerKg;
}

/**
 * Calculate single dose from daily dose and frequency
 */
export function calculateSingleDose(dailyDose: number, frequency: number): number {
  if (frequency <= 0) return dailyDose;
  return dailyDose / frequency;
}

/**
 * Round to specified decimal places
 */
export function roundTo(value: number, decimalPlaces: number): number {
  const multiplier = Math.pow(10, decimalPlaces);
  return Math.round(value * multiplier) / multiplier;
}

/**
 * Convert dose in mg to administration units (tablets, ml, etc.)
 */
export function convertToAdministrationUnits(
  doseInMg: number,
  medication: Medication
): AdministrationAmount {
  const { presentation } = medication;
  const { type, concentration, concentrationUnit, volume } = presentation;

  let amount = 0;
  let unit = '';
  let description = '';

  switch (type) {
    case 'tablet':
    case 'capsule':
      // Direct conversion: mg to tablets/capsules
      amount = roundTo(doseInMg / concentration, CONFIG.DOSE_DECIMAL_PLACES);
      unit = type === 'tablet' ? LABELS.TABLETS : LABELS.CAPSULES;
      description = `${amount} ${unit}`;
      break;

    case 'syrup':
    case 'suspension':
      // Handle different concentration units
      if (concentrationUnit.includes('/')) {
        // e.g., "100mg/5ml" or "mg/ml"
        const parts = concentrationUnit.split('/');
        const mgPart = parseFloat(parts[0].replace('mg', '')) || concentration;
        const mlPart = parts[1] ? parseFloat(parts[1].replace('ml', '')) : 1;

        // Calculate ml needed
        amount = roundTo((doseInMg * mlPart) / mgPart, CONFIG.VOLUME_DECIMAL_PLACES);
      } else {
        // Simple mg/ml (concentration per ml)
        amount = roundTo(doseInMg / concentration, CONFIG.VOLUME_DECIMAL_PLACES);
      }
      unit = LABELS.ML;
      description = `${amount} ${unit}`;
      break;

    case 'drops':
      // Calculate ml first, then convert to drops
      let mlAmount = 0;
      if (concentrationUnit.includes('/ml')) {
        mlAmount = doseInMg / concentration;
      } else {
        mlAmount = doseInMg / concentration;
      }
      const drops = Math.round(mlAmount * CONFIG.DROPS_PER_ML);
      amount = roundTo(mlAmount, CONFIG.VOLUME_DECIMAL_PLACES);
      unit = LABELS.DROPS;
      description = `${drops} ${unit} (${amount} ${LABELS.ML})`;
      break;

    case 'injection':
    case 'powder':
      // Similar to syrup/suspension
      amount = roundTo(doseInMg / concentration, CONFIG.VOLUME_DECIMAL_PLACES);
      unit = LABELS.ML;
      description = `${amount} ${unit}`;
      break;

    default:
      amount = roundTo(doseInMg, CONFIG.DOSE_DECIMAL_PLACES);
      unit = LABELS.MG;
      description = `${amount} ${unit}`;
  }

  return { amount, unit, description };
}

/**
 * Format frequency as Spanish text
 */
export function formatFrequency(frequency?: number): string {
  if (!frequency || frequency <= 0) return '';

  if (frequency === 1) {
    return 'una vez al día';
  }

  // Calculate hours between doses
  const hoursBetween = 24 / frequency;

  if (hoursBetween === Math.floor(hoursBetween)) {
    return `${LABELS.EVERY} ${hoursBetween} ${LABELS.HOURS}`;
  }

  return `${frequency} ${LABELS.TIMES_PER_DAY}`;
}

/**
 * Validate dose against safety limits
 */
export function validateDoseSafety(
  singleDose: number,
  dailyDose: number,
  medication: Medication
): string[] {
  const warnings: string[] = [];
  const { doseFormula } = medication;

  // Check single dose limits
  if (doseFormula.maxSingleDose && singleDose > doseFormula.maxSingleDose) {
    warnings.push(
      `${LABELS.WARNING}: ${LABELS.EXCEEDS_MAX} por toma (${doseFormula.maxSingleDose}mg)`
    );
  }

  if (doseFormula.minDose && singleDose < doseFormula.minDose) {
    warnings.push(
      `${LABELS.WARNING}: ${LABELS.BELOW_MIN} por toma (${doseFormula.minDose}mg)`
    );
  }

  // Check daily dose limits
  if (doseFormula.maxDailyDose && dailyDose > doseFormula.maxDailyDose) {
    warnings.push(
      `${LABELS.WARNING}: ${LABELS.EXCEEDS_MAX} diaria (${doseFormula.maxDailyDose}mg)`
    );
  }

  // Add general warning if any limits exceeded
  if (warnings.length > 0) {
    warnings.push(LABELS.CONSULT_DOCTOR);
  }

  return warnings;
}

/**
 * Main calculation function
 */
export function calculateDose(
  patientData: PatientData,
  medication: Medication
): DoseCalculation {
  const weightKg = getWeightInKg(patientData);
  const { doseFormula } = medication;

  let dailyDose = 0;
  let singleDose = 0;

  // Calculate based on dose formula type
  switch (doseFormula.type) {
    case 'mg_per_kg':
      singleDose = calculateMgPerKg(weightKg, doseFormula.value);
      dailyDose = singleDose * (doseFormula.frequency || 1);
      break;

    case 'mg_per_kg_per_day':
      dailyDose = calculateMgPerKg(weightKg, doseFormula.value);
      singleDose = calculateSingleDose(dailyDose, doseFormula.frequency || 1);
      break;

    case 'fixed_dose':
      singleDose = doseFormula.value;
      dailyDose = singleDose * (doseFormula.frequency || 1);
      break;

    case 'custom':
    default:
      singleDose = doseFormula.value;
      dailyDose = singleDose * (doseFormula.frequency || 1);
      break;
  }

  // Round doses
  singleDose = roundTo(singleDose, CONFIG.DOSE_DECIMAL_PLACES);
  dailyDose = roundTo(dailyDose, CONFIG.DOSE_DECIMAL_PLACES);

  // Validate safety
  const warnings = validateDoseSafety(singleDose, dailyDose, medication);

  // Convert to administration units
  const administrationAmount = convertToAdministrationUnits(singleDose, medication);

  // Format frequency
  const frequency = formatFrequency(doseFormula.frequency);

  const calculatedDose: CalculatedDose = {
    singleDose,
    singleDoseUnit: LABELS.MG,
    dailyDose,
    dailyDoseUnit: LABELS.MG,
    administrationAmount,
    frequency,
  };

  return {
    patientData,
    medication,
    calculatedDose,
    warnings,
    timestamp: new Date(),
  };
}
