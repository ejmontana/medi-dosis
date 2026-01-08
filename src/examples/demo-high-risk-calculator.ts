/**
 * SCRIPT DE DEMOSTRACIÓN - Sistema de Medicamentos de Alto Riesgo
 *
 * Este script muestra ejemplos prácticos de uso del sistema.
 * Para ejecutar: ts-node src/examples/demo-high-risk-calculator.ts
 */

import {
  getHighRiskMedicationById,
  getAllHighRiskMedications,
} from '../data/high-risk-medications-database';

import { calculateHighRiskMedication } from '../utils/high-risk-calculator-engine';

import type {
  ExtendedPatientData,
  InsulinParameters,
  CriticalInfusionParameters,
} from '../types/high-risk-medications';

// ============================================================================
// UTILIDAD: Imprimir resultados con formato
// ============================================================================

function printSeparator(title?: string) {
  console.log('\n' + '═'.repeat(80));
  if (title) {
    console.log(`  ${title}`);
    console.log('═'.repeat(80));
  }
}

function printResult(result: any) {
  if (!result.success) {
    console.log('\n❌ CÁLCULO BLOQUEADO\n');

    if (result.hardStopViolated) {
      console.log('🚨 HARD STOP ACTIVADO:');
      console.log(`   Tipo: ${result.hardStopViolated.stop.type}`);
      console.log(`   Valor calculado: ${result.hardStopViolated.calculatedValue}`);
      console.log(`   Límite: ${result.hardStopViolated.stop.value} ${result.hardStopViolated.stop.unit}`);
      console.log(`\n   ${result.hardStopViolated.stop.message}`);
      console.log(`   ${result.hardStopViolated.stop.rationale}\n`);
    }

    if (result.safetyWarnings?.length > 0) {
      console.log('⚠️ ADVERTENCIAS:');
      result.safetyWarnings.forEach((w: string) => console.log(`   ${w}`));
    }

    return;
  }

  console.log('\n✅ CÁLCULO EXITOSO\n');

  // Función renal
  if (result.renalFunction) {
    console.log('📋 FUNCIÓN RENAL:');
    console.log(`   ClCr: ${result.renalFunction.value} ml/min`);
    console.log(`   Categoría: ${result.renalFunction.category}\n`);
  }

  // Resultado de insulina
  if (result.insulinResult) {
    console.log('💉 DOSIS DE INSULINA:');
    console.log(`   Corrección: ${result.insulinResult.correctionDose} U`);
    console.log(`   Alimentos: ${result.insulinResult.mealDose} U`);
    console.log(`   TOTAL: ${result.insulinResult.totalDose} U\n`);
  }

  // Resultado de infusión
  if (result.infusionResult) {
    console.log('💧 CONFIGURACIÓN DE INFUSIÓN:');
    console.log(`   Velocidad de bomba: ${result.infusionResult.rateMLHour} ml/h`);
    console.log(`   Dosis: ${result.infusionResult.rateMcgKgMin} mcg/kg/min`);
    console.log(`   Total: ${result.infusionResult.rateMcgMin} mcg/min\n`);
  }

  // Dosis final
  if (result.finalDose) {
    console.log('💊 DOSIS FINAL:');
    console.log(`   ${result.finalDose.amount} ${result.finalDose.unit}`);
    if (result.finalDose.frequency) {
      console.log(`   Frecuencia: ${result.finalDose.frequency}`);
    }
    console.log(`   ${result.finalDose.administrationInstructions}\n`);
  }

  // Explicación
  if (result.calculationSteps?.length > 0) {
    console.log('📝 EXPLICACIÓN PASO A PASO:\n');
    result.calculationSteps.forEach((step: string) => console.log(step));
    console.log('');
  }

  // Advertencias
  if (result.safetyWarnings?.length > 0) {
    console.log('⚠️ ADVERTENCIAS DE SEGURIDAD:');
    result.safetyWarnings.forEach((w: string) => console.log(`   ${w}`));
    console.log('');
  }

  // Monitoreo
  if (result.monitoringRequired?.length > 0) {
    console.log('📊 MONITOREO REQUERIDO:');
    result.monitoringRequired.forEach((m: string) => console.log(`   • ${m}`));
    console.log('');
  }

  // Revisiones requeridas
  if (result.requiresPharmacistReview || result.requiresPhysicianConfirmation) {
    console.log('✅ VERIFICACIÓN REQUERIDA:');
    if (result.requiresPharmacistReview) {
      console.log('   □ Revisión por Farmacéutico');
    }
    if (result.requiresPhysicianConfirmation) {
      console.log('   □ Confirmación por Médico');
    }
    console.log('');
  }
}

// ============================================================================
// EJEMPLO 1: MEROPENEM - Ajuste por Función Renal
// ============================================================================

function demoMeropenem() {
  printSeparator('EJEMPLO 1: MEROPENEM - Ajuste por Función Renal');

  console.log('\n📋 CASO CLÍNICO:');
  console.log('   Paciente: Mujer, 68 años, 55 kg');
  console.log('   Creatinina: 2.1 mg/dL (elevada)');
  console.log('   Diagnóstico: Neumonía nosocomial');
  console.log('   Indicación: Meropenem ajustado por función renal\n');

  const meropenem = getHighRiskMedicationById('meropenem-001');

  if (!meropenem) {
    console.error('❌ Medicamento no encontrado');
    return;
  }

  const patientData: ExtendedPatientData = {
    weight: 55,
    weightUnit: 'kg',
    age: 68,
    ageUnit: 'years',
    sex: 'female',
    serumCreatinine: 2.1,
  };

  const result = calculateHighRiskMedication(meropenem, patientData);
  printResult(result);
}

// ============================================================================
// EJEMPLO 2: INSULINA - Corrección de Hiperglucemia
// ============================================================================

function demoInsulin() {
  printSeparator('EJEMPLO 2: INSULINA - Corrección de Hiperglucemia');

  console.log('\n📋 CASO CLÍNICO:');
  console.log('   Paciente: Hombre, 45 años, 85 kg');
  console.log('   Glucemia: 280 mg/dL (hiperglucemia)');
  console.log('   Va a comer: 60g de carbohidratos');
  console.log('   Factor de sensibilidad: 40 mg/dL por unidad\n');

  const insulin = getHighRiskMedicationById('insulin-rapid-001');

  if (!insulin) {
    console.error('❌ Medicamento no encontrado');
    return;
  }

  const patientData: ExtendedPatientData = {
    weight: 85,
    weightUnit: 'kg',
    age: 45,
    ageUnit: 'years',
    glucose: 280,
  };

  const insulinParams: InsulinParameters = {
    currentGlucose: 280,
    targetGlucose: 120,
    sensitivityFactor: 40,
    carbRatio: 12,
    carbsToEat: 60,
  };

  const result = calculateHighRiskMedication(insulin, patientData, { insulinParams });
  printResult(result);
}

// ============================================================================
// EJEMPLO 3: ADRENALINA - Infusión Crítica
// ============================================================================

function demoEpinephrine() {
  printSeparator('EJEMPLO 3: ADRENALINA - Infusión Crítica');

  console.log('\n📋 CASO CLÍNICO:');
  console.log('   Paciente: Hombre, 75 kg');
  console.log('   Diagnóstico: Shock séptico refractario');
  console.log('   PAM: 55 mmHg (objetivo: >65 mmHg)');
  console.log('   Mezcla: 4mg en 250ml SSN');
  console.log('   Dosis inicial: 0.1 mcg/kg/min\n');

  const epinephrine = getHighRiskMedicationById('epinephrine-infusion-001');

  if (!epinephrine) {
    console.error('❌ Medicamento no encontrado');
    return;
  }

  const patientData: ExtendedPatientData = {
    weight: 75,
    weightUnit: 'kg',
    age: 55,
    ageUnit: 'years',
  };

  const infusionParams: CriticalInfusionParameters = {
    patientWeightKg: 75,
    doseMcgKgMin: 0.1,
    concentrationMgMl: 0.016, // 4mg / 250ml
    volumeMl: 250,
    drugAmountMg: 4,
  };

  const result = calculateHighRiskMedication(epinephrine, patientData, { infusionParams });
  printResult(result);
}

// ============================================================================
// EJEMPLO 4: HIPOGLUCEMIA - Hard Stop Bloqueado
// ============================================================================

function demoHypoglycemiaBlock() {
  printSeparator('EJEMPLO 4: HIPOGLUCEMIA - Hard Stop de Seguridad');

  console.log('\n📋 CASO CLÍNICO:');
  console.log('   Paciente: Mujer, 60 años, 70 kg');
  console.log('   Glucemia: 65 mg/dL (¡HIPOGLUCEMIA!)');
  console.log('   Intentando calcular dosis de insulina...\n');

  const insulin = getHighRiskMedicationById('insulin-rapid-001');

  if (!insulin) {
    console.error('❌ Medicamento no encontrado');
    return;
  }

  const patientData: ExtendedPatientData = {
    weight: 70,
    weightUnit: 'kg',
    age: 60,
    ageUnit: 'years',
    glucose: 65, // ⚠️ Bajo el umbral
  };

  const insulinParams: InsulinParameters = {
    currentGlucose: 65,
    targetGlucose: 120,
    sensitivityFactor: 50,
  };

  const result = calculateHighRiskMedication(insulin, patientData, { insulinParams });
  printResult(result);
}

// ============================================================================
// EJEMPLO 5: DOSIS EXCESIVA - Hard Stop Máximo
// ============================================================================

function demoExcessiveDose() {
  printSeparator('EJEMPLO 5: DOSIS EXCESIVA - Hard Stop de Dosis Máxima');

  console.log('\n📋 CASO CLÍNICO:');
  console.log('   Paciente: Hombre obeso, 35 años, 120 kg');
  console.log('   Creatinina: 0.9 mg/dL (función renal normal)');
  console.log('   Cálculo: 20 mg/kg × 120 kg = 2400 mg');
  console.log('   ⚠️ EXCEDE DOSIS MÁXIMA DE 2000 mg\n');

  const meropenem = getHighRiskMedicationById('meropenem-001');

  if (!meropenem) {
    console.error('❌ Medicamento no encontrado');
    return;
  }

  const patientData: ExtendedPatientData = {
    weight: 120,
    weightUnit: 'kg',
    age: 35,
    ageUnit: 'years',
    sex: 'male',
    serumCreatinine: 0.9,
  };

  const result = calculateHighRiskMedication(meropenem, patientData);
  printResult(result);
}

// ============================================================================
// EJEMPLO 6: LISTAR MEDICAMENTOS DISPONIBLES
// ============================================================================

function listAvailableMedications() {
  printSeparator('MEDICAMENTOS DE ALTO RIESGO DISPONIBLES');

  const medications = getAllHighRiskMedications();

  console.log(`\nTotal de medicamentos configurados: ${medications.length}\n`);

  medications.forEach((med, index) => {
    const riskEmoji = med.riskLevel === 'critical' ? '🚨' : '⚠️';
    console.log(`${index + 1}. ${riskEmoji} ${med.name}`);
    console.log(`   Principio activo: ${med.activeIngredient}`);
    console.log(`   Tipo de cálculo: ${med.calculationType}`);
    console.log(`   Nivel de riesgo: ${med.riskLevel.toUpperCase()}`);
    console.log(`   Hard Stops: ${med.hardStops.length}`);
    console.log('');
  });
}

// ============================================================================
// EJECUTAR TODOS LOS EJEMPLOS
// ============================================================================

function runAllDemos() {
  console.clear();

  printSeparator('🏥 SISTEMA DE CÁLCULO DE MEDICAMENTOS DE ALTO RIESGO');
  console.log('\n   Demostración de Casos Clínicos\n');

  listAvailableMedications();

  demoMeropenem();
  demoInsulin();
  demoEpinephrine();
  demoHypoglycemiaBlock();
  demoExcessiveDose();

  printSeparator();
  console.log('\n✅ DEMOSTRACIÓN COMPLETA\n');
  console.log('⚠️  RECORDATORIO:');
  console.log('    Este sistema es una herramienta de apoyo clínico.');
  console.log('    SIEMPRE verificar cálculos con un segundo profesional.');
  console.log('    Consultar protocolos institucionales.\n');
  printSeparator();
}

// Ejecutar si se corre directamente
if (require.main === module) {
  runAllDemos();
}

// Exportar funciones individuales para uso en tests
export {
  demoMeropenem,
  demoInsulin,
  demoEpinephrine,
  demoHypoglycemiaBlock,
  demoExcessiveDose,
  listAvailableMedications,
};
