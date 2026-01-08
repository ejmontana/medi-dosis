/**
 * CÁLCULOS PARA MEDICAMENTOS DE ALTO RIESGO
 * Funciones con validaciones estrictas y explicaciones paso a paso
 */

import type {
  ExtendedPatientData,
  CreatinineClearance,
  InsulinParameters,
  InsulinDoseResult,
  CriticalInfusionParameters,
  CriticalInfusionResult,
  HighRiskMedication,
  HighRiskCalculationResult,
  HardStop,
  MedicationSafetyError,
} from '../types/high-risk-medications';

/**
 * CÁLCULO DE ACLARAMIENTO DE CREATININA
 * Fórmula de Cockcroft-Gault
 */
export function calculateCreatinineClearance(
  patientData: ExtendedPatientData
): CreatinineClearance {
  const explanation: string[] = [];

  // Validar datos requeridos
  if (!patientData.age || !patientData.weight || !patientData.serumCreatinine || !patientData.sex) {
    throw new Error('Datos insuficientes: se requiere edad, peso, creatinina sérica y sexo');
  }

  // Convertir peso a kg si es necesario
  const weightKg = patientData.weightUnit === 'lb'
    ? patientData.weight * 0.453592
    : patientData.weight;

  // Convertir edad a años si es necesario
  let ageYears = patientData.age;
  if (patientData.ageUnit === 'months') {
    ageYears = patientData.age / 12;
  } else if (patientData.ageUnit === 'days') {
    ageYears = patientData.age / 365;
  }

  const creatinine = patientData.serumCreatinine;
  const isMale = patientData.sex === 'male';

  explanation.push('📋 CÁLCULO DE ACLARAMIENTO DE CREATININA');
  explanation.push('Fórmula de Cockcroft-Gault:');
  explanation.push('');

  if (isMale) {
    explanation.push('ClCr = [(140 - edad) × peso] / (72 × Cr sérica)');
  } else {
    explanation.push('ClCr = [(140 - edad) × peso × 0.85] / (72 × Cr sérica)');
  }

  explanation.push('');
  explanation.push('Datos del paciente:');
  explanation.push(`• Edad: ${ageYears.toFixed(1)} años`);
  explanation.push(`• Peso: ${weightKg.toFixed(1)} kg`);
  explanation.push(`• Creatinina sérica: ${creatinine} mg/dL`);
  explanation.push(`• Sexo: ${isMale ? 'Masculino' : 'Femenino'}`);
  explanation.push('');

  // Cálculo paso a paso
  const step1 = 140 - ageYears;
  explanation.push(`Paso 1: 140 - ${ageYears.toFixed(1)} = ${step1.toFixed(1)}`);

  const step2 = step1 * weightKg;
  explanation.push(`Paso 2: ${step1.toFixed(1)} × ${weightKg.toFixed(1)} = ${step2.toFixed(1)}`);

  const step3 = 72 * creatinine;
  explanation.push(`Paso 3: 72 × ${creatinine} = ${step3.toFixed(1)}`);

  let clearance = step2 / step3;
  explanation.push(`Paso 4: ${step2.toFixed(1)} / ${step3.toFixed(1)} = ${clearance.toFixed(1)}`);

  if (!isMale) {
    explanation.push(`Paso 5: ${clearance.toFixed(1)} × 0.85 (factor mujer) = ${(clearance * 0.85).toFixed(1)}`);
    clearance = clearance * 0.85;
  }

  explanation.push('');
  explanation.push(`✅ RESULTADO: ${clearance.toFixed(1)} ml/min`);

  // Categorizar función renal
  let category: CreatinineClearance['category'];
  let categoryDescription: string;

  if (clearance >= 90) {
    category = 'normal';
    categoryDescription = 'Función renal normal';
  } else if (clearance >= 60) {
    category = 'mild';
    categoryDescription = 'Insuficiencia renal leve (ERC estadio 2)';
  } else if (clearance >= 30) {
    category = 'moderate';
    categoryDescription = 'Insuficiencia renal moderada (ERC estadio 3)';
  } else if (clearance >= 15) {
    category = 'severe';
    categoryDescription = 'Insuficiencia renal severa (ERC estadio 4)';
  } else {
    category = 'dialysis';
    categoryDescription = 'Falla renal (ERC estadio 5 - requiere diálisis)';
  }

  explanation.push(`📊 Categoría: ${categoryDescription}`);

  return {
    value: Math.round(clearance * 10) / 10,
    formula: 'Cockcroft-Gault',
    category,
    explanation,
  };
}

/**
 * CÁLCULO DE DOSIS DE INSULINA
 * Incluye corrección por hiperglucemia y cobertura de carbohidratos
 */
export function calculateInsulinDose(
  params: InsulinParameters,
  config: HighRiskMedication['insulinConfig']
): InsulinDoseResult {
  const explanation: string[] = [];
  const warnings: string[] = [];

  if (!config) {
    throw new Error('Configuración de insulina no disponible');
  }

  explanation.push('💉 CÁLCULO DE DOSIS DE INSULINA');
  explanation.push('');

  // Verificar hipoglucemia
  if (params.currentGlucose < config.hypoglycemiaThreshold) {
    warnings.push(`⚠️ HIPOGLUCEMIA DETECTADA (${params.currentGlucose} mg/dL)`);
    warnings.push('❌ NO ADMINISTRAR INSULINA');
    warnings.push('🚨 Tratar hipoglucemia inmediatamente con glucosa oral o IV');

    return {
      correctionDose: 0,
      mealDose: 0,
      totalDose: 0,
      explanation: [
        ...explanation,
        `Glucemia actual: ${params.currentGlucose} mg/dL`,
        `Umbral de hipoglucemia: ${config.hypoglycemiaThreshold} mg/dL`,
        '',
        '🚫 CONTRAINDICADA LA ADMINISTRACIÓN DE INSULINA',
      ],
      warnings,
    };
  }

  // 1. DOSIS DE CORRECCIÓN
  explanation.push('1️⃣ DOSIS DE CORRECCIÓN:');
  explanation.push(`Glucemia actual: ${params.currentGlucose} mg/dL`);
  explanation.push(`Glucemia objetivo: ${params.targetGlucose} mg/dL`);
  explanation.push(`Factor de sensibilidad: ${params.sensitivityFactor} mg/dL por unidad`);
  explanation.push('');

  const glucoseDifference = params.currentGlucose - params.targetGlucose;
  explanation.push(`Diferencia: ${params.currentGlucose} - ${params.targetGlucose} = ${glucoseDifference} mg/dL`);

  let correctionDose = 0;
  if (glucoseDifference > 0) {
    correctionDose = glucoseDifference / params.sensitivityFactor;
    explanation.push(`Dosis de corrección: ${glucoseDifference} / ${params.sensitivityFactor} = ${correctionDose.toFixed(1)} U`);
  } else {
    explanation.push('No requiere corrección (glucemia en objetivo o por debajo)');
    correctionDose = 0;
  }

  // Redondear a 0.5 unidades (práctica clínica)
  correctionDose = Math.round(correctionDose * 2) / 2;
  explanation.push(`✅ Dosis de corrección redondeada: ${correctionDose} U`);
  explanation.push('');

  // 2. DOSIS PARA ALIMENTOS (si aplica)
  let mealDose = 0;
  if (params.carbRatio && params.carbsToEat && params.carbsToEat > 0) {
    explanation.push('2️⃣ DOSIS PARA COBERTURA DE CARBOHIDRATOS:');
    explanation.push(`Carbohidratos a consumir: ${params.carbsToEat} g`);
    explanation.push(`Relación I:CHO: 1 unidad por ${params.carbRatio} g de CHO`);
    explanation.push('');

    mealDose = params.carbsToEat / params.carbRatio;
    explanation.push(`Dosis para alimentos: ${params.carbsToEat} / ${params.carbRatio} = ${mealDose.toFixed(1)} U`);

    // Redondear a 0.5 unidades
    mealDose = Math.round(mealDose * 2) / 2;
    explanation.push(`✅ Dosis para alimentos redondeada: ${mealDose} U`);
    explanation.push('');
  }

  // 3. DOSIS TOTAL
  const totalDose = correctionDose + mealDose;
  explanation.push('3️⃣ DOSIS TOTAL:');
  explanation.push(`${correctionDose} U (corrección) + ${mealDose} U (alimentos) = ${totalDose} U`);
  explanation.push('');
  explanation.push(`💉 DOSIS FINAL: ${totalDose} UNIDADES`);

  // Advertencias adicionales
  if (params.currentGlucose > config.severeHyperglycemiaThreshold) {
    warnings.push(`⚠️ HIPERGLUCEMIA SEVERA (${params.currentGlucose} mg/dL)`);
    warnings.push('Considerar evaluación médica inmediata');
    warnings.push('Verificar cetonas en orina/sangre');
  }

  if (totalDose > 20) {
    warnings.push('⚠️ Dosis elevada (>20 U)');
    warnings.push('Considerar dividir en múltiples sitios de inyección');
    warnings.push('Verificar cálculo con médico tratante');
  }

  return {
    correctionDose,
    mealDose,
    totalDose,
    explanation,
    warnings,
  };
}

/**
 * CÁLCULO DE INFUSIÓN CRÍTICA
 * Conversión de mcg/kg/min a ml/h
 */
export function calculateCriticalInfusion(
  params: CriticalInfusionParameters
): CriticalInfusionResult {
  const explanation: string[] = [];
  const warnings: string[] = [];

  explanation.push('💧 CÁLCULO DE INFUSIÓN CRÍTICA');
  explanation.push('');

  // Validaciones
  if (params.patientWeightKg <= 0) {
    throw new Error('Peso del paciente debe ser mayor a 0');
  }
  if (params.drugAmountMg <= 0) {
    throw new Error('Cantidad de fármaco debe ser mayor a 0');
  }

  explanation.push('📋 DATOS DE LA MEZCLA:');
  explanation.push(`Fármaco: ${params.drugAmountMg} mg en ${params.volumeMl} ml`);

  // Calcular concentración real de la mezcla
  const actualConcentrationMgMl = params.drugAmountMg / params.volumeMl;
  explanation.push(`Concentración: ${params.drugAmountMg} / ${params.volumeMl} = ${actualConcentrationMgMl.toFixed(3)} mg/ml`);
  explanation.push('');

  explanation.push('📋 DATOS DEL PACIENTE:');
  explanation.push(`Peso: ${params.patientWeightKg} kg`);
  explanation.push(`Dosis deseada: ${params.doseMcgKgMin} mcg/kg/min`);
  explanation.push('');

  explanation.push('🧮 CÁLCULO PASO A PASO:');
  explanation.push('');

  // Paso 1: Calcular dosis total en mcg/min
  const totalDoseMcgMin = params.doseMcgKgMin * params.patientWeightKg;
  explanation.push(`1. Dosis total por minuto:`);
  explanation.push(`   ${params.doseMcgKgMin} mcg/kg/min × ${params.patientWeightKg} kg = ${totalDoseMcgMin.toFixed(2)} mcg/min`);
  explanation.push('');

  // Paso 2: Convertir mcg/min a mg/min
  const totalDoseMgMin = totalDoseMcgMin / 1000;
  explanation.push(`2. Convertir a mg/min:`);
  explanation.push(`   ${totalDoseMcgMin.toFixed(2)} mcg/min ÷ 1000 = ${totalDoseMgMin.toFixed(4)} mg/min`);
  explanation.push('');

  // Paso 3: Convertir mg/min a mg/hora
  const totalDoseMgHour = totalDoseMgMin * 60;
  explanation.push(`3. Convertir a mg/hora:`);
  explanation.push(`   ${totalDoseMgMin.toFixed(4)} mg/min × 60 = ${totalDoseMgHour.toFixed(3)} mg/h`);
  explanation.push('');

  // Paso 4: Calcular ml/h según concentración
  const rateMLHour = totalDoseMgHour / actualConcentrationMgMl;
  explanation.push(`4. Calcular velocidad en ml/h:`);
  explanation.push(`   ${totalDoseMgHour.toFixed(3)} mg/h ÷ ${actualConcentrationMgMl.toFixed(3)} mg/ml = ${rateMLHour.toFixed(2)} ml/h`);
  explanation.push('');

  // Calcular dosis total en 24h
  const totalDailyDoseMg = totalDoseMgHour * 24;
  explanation.push(`📊 DOSIS DIARIA TOTAL:`);
  explanation.push(`   ${totalDoseMgHour.toFixed(3)} mg/h × 24 h = ${totalDailyDoseMg.toFixed(2)} mg/día`);
  explanation.push('');

  explanation.push(`✅ VELOCIDAD DE INFUSIÓN: ${rateMLHour.toFixed(2)} ml/h`);

  // Advertencias de seguridad
  if (rateMLHour < 0.5) {
    warnings.push('⚠️ Velocidad muy baja (<0.5 ml/h)');
    warnings.push('Verificar precisión de la bomba de infusión');
    warnings.push('Considerar preparar una concentración menor');
  }

  if (rateMLHour > 100) {
    warnings.push('⚠️ Velocidad muy alta (>100 ml/h)');
    warnings.push('Considerar preparar una concentración mayor');
    warnings.push('Verificar que el volumen sea apropiado para el paciente');
  }

  return {
    rateMLHour: Math.round(rateMLHour * 100) / 100,
    rateMcgMin: Math.round(totalDoseMcgMin * 100) / 100,
    rateMcgKgMin: params.doseMcgKgMin,
    totalDailyDoseMg: Math.round(totalDailyDoseMg * 100) / 100,
    explanation,
    warnings,
  };
}

/**
 * VALIDAR HARD STOPS
 * Verifica si algún límite absoluto fue excedido
 */
export function validateHardStops(
  calculatedValue: number,
  valueType: HardStop['type'],
  hardStops: HardStop[]
): HardStop | null {
  const relevantStops = hardStops.filter(stop => stop.type === valueType);

  for (const stop of relevantStops) {
    if (calculatedValue > stop.value) {
      return stop;
    }
  }

  return null;
}

/**
 * AJUSTAR DOSIS POR FUNCIÓN RENAL
 */
export function adjustDoseForRenalFunction(
  baseDose: number,
  clearance: number,
  medication: HighRiskMedication
): { adjustedDose: number; explanation: string[]; warnings: string[] } {
  const explanation: string[] = [];
  const warnings: string[] = [];

  if (!medication.renalAdjustment) {
    return { adjustedDose: baseDose, explanation: ['No requiere ajuste renal'], warnings: [] };
  }

  explanation.push('🔍 AJUSTE POR FUNCIÓN RENAL');
  explanation.push(`Aclaramiento de creatinina: ${clearance} ml/min`);
  explanation.push('');

  // Buscar el rango apropiado
  const range = medication.renalAdjustment.adjustmentRanges.find(
    r => clearance >= r.minClearance && clearance < r.maxClearance
  );

  if (!range) {
    warnings.push('⚠️ No se encontró rango de ajuste apropiado');
    warnings.push('Consultar con nefrólogo o farmacólogo clínico');
    return { adjustedDose: baseDose, explanation, warnings };
  }

  explanation.push(`Rango aplicable: ${range.minClearance}-${range.maxClearance} ml/min`);
  explanation.push(`Factor de ajuste: ${range.doseAdjustment}%`);
  explanation.push('');

  const adjustedDose = (baseDose * range.doseAdjustment) / 100;
  explanation.push(`Dosis ajustada: ${baseDose} × ${range.doseAdjustment / 100} = ${adjustedDose.toFixed(2)} mg`);

  if (range.frequencyAdjustment) {
    explanation.push(`Frecuencia ajustada: ${range.frequencyAdjustment}`);
  }

  if (range.warning) {
    warnings.push(`⚠️ ${range.warning}`);
  }

  // Agregar requerimientos de monitoreo
  if (medication.renalAdjustment.requiresMonitoring.length > 0) {
    warnings.push('📊 Monitorear:');
    medication.renalAdjustment.requiresMonitoring.forEach(param => {
      warnings.push(`   • ${param}`);
    });
  }

  return { adjustedDose, explanation, warnings };
}

/**
 * REDONDEAR DOSIS A UNIDADES PRÁCTICAS
 */
export function roundDoseToSafeIncrement(dose: number, increment: number): number {
  return Math.round(dose / increment) * increment;
}
