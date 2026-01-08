/**
 * BASE DE DATOS DE MEDICAMENTOS DE ALTO RIESGO
 * Definiciones completas con hard stops y configuraciones de seguridad
 */

import type { HighRiskMedication } from '../types/high-risk-medications';

export const HIGH_RISK_MEDICATIONS_DB: HighRiskMedication[] = [
  // ============================================================================
  // MEROPENEM - Antibiótico con ajuste renal obligatorio
  // ============================================================================
  {
    id: 'meropenem-001',
    name: 'Meropenem',
    activeIngredient: 'Meropenem trihidratado',
    riskLevel: 'high',
    calculationType: 'renal_adjustment',

    requiredVariables: {
      weight: true,
      age: true,
      sex: true,
      serumCreatinine: true,
      height: false,
    },

    // HARD STOPS - Límites absolutos de seguridad
    hardStops: [
      {
        type: 'max_single_dose',
        value: 2000, // mg
        unit: 'mg',
        message: '❌ DOSIS ÚNICA EXCEDE EL MÁXIMO PERMITIDO',
        rationale: 'Dosis única máxima: 2g (2000mg). Dosis mayores no mejoran eficacia y aumentan riesgo de convulsiones.',
      },
      {
        type: 'max_daily_dose',
        value: 6000, // mg
        unit: 'mg/día',
        message: '❌ DOSIS DIARIA EXCEDE EL MÁXIMO PERMITIDO',
        rationale: 'Dosis diaria máxima: 6g. Dosis superiores aumentan significativamente el riesgo de efectos adversos neurológicos.',
      },
      {
        type: 'critical_parameter',
        value: 10, // ClCr mínimo
        unit: 'ml/min',
        message: '⚠️ FUNCIÓN RENAL CRÍTICA - Consultar nefrología',
        rationale: 'Con ClCr <10 ml/min requiere ajuste extremo o modalidad alternativa (hemodiálisis).',
      },
    ],

    // CONFIGURACIÓN DE AJUSTE RENAL
    renalAdjustment: {
      baseFormula: {
        type: 'mg_per_kg',
        value: 20, // 20 mg/kg/dosis
        frequency: 3, // cada 8 horas
      },

      // Rangos de ajuste según Cockcroft-Gault
      adjustmentRanges: [
        {
          minClearance: 50,
          maxClearance: 999,
          doseAdjustment: 100, // Dosis completa
          frequencyAdjustment: 'cada 8 horas',
          warning: 'Función renal normal - dosis estándar',
        },
        {
          minClearance: 30,
          maxClearance: 50,
          doseAdjustment: 100, // Misma dosis
          frequencyAdjustment: 'cada 12 horas',
          warning: 'Insuficiencia renal moderada - aumentar intervalo',
        },
        {
          minClearance: 10,
          maxClearance: 30,
          doseAdjustment: 50, // 50% de la dosis
          frequencyAdjustment: 'cada 12 horas',
          warning: 'Insuficiencia renal severa - reducir dosis y aumentar intervalo',
        },
        {
          minClearance: 0,
          maxClearance: 10,
          doseAdjustment: 50, // 50% de la dosis
          frequencyAdjustment: 'cada 24 horas',
          warning: '⚠️ CRÍTICO: Considerar hemodiálisis. Administrar dosis después de cada sesión.',
        },
      ],

      requiresMonitoring: [
        'Función renal (creatinina) cada 48-72h',
        'Signos de neurotoxicidad (temblor, convulsiones)',
        'Niveles séricos si disponible (no rutinario)',
      ],
    },

    standardPresentation: {
      type: 'injection',
      concentration: 1000,
      concentrationUnit: 'mg/vial',
      volume: 10,
    },

    clinicalWarnings: [
      '⚠️ Riesgo de convulsiones en pacientes con antecedentes o disfunción renal',
      '⚠️ Reduce el umbral convulsivo - evitar con otros epileptogénicos',
      '⚠️ Hipersensibilidad cruzada con otros carbapenems y β-lactámicos',
      '⚠️ Precaución en meningitis (atraviesa BHE y puede acumularse)',
    ],

    monitoringParameters: [
      'Función renal (Cr, BUN)',
      'Estado neurológico',
      'Cultivos y antibiograma',
      'Hemograma (leucocitos)',
    ],

    contraindicationsCheck: [
      {
        parameter: 'serumCreatinine',
        condition: '>5',
        message: 'Creatinina >5 mg/dL - Evaluar hemodiálisis urgente',
      },
    ],

    references: [
      'Ficha técnica Meropenem FDA',
      'Sanford Guide to Antimicrobial Therapy 2024',
      'Guidelines for dosing in renal impairment - Am J Kidney Dis',
    ],

    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // ============================================================================
  // INSULINA RÁPIDA - Cálculo dinámico con corrección por glucemia
  // ============================================================================
  {
    id: 'insulin-rapid-001',
    name: 'Insulina Regular (Rápida)',
    activeIngredient: 'Insulina humana regular',
    riskLevel: 'critical',
    calculationType: 'dynamic_insulin',

    requiredVariables: {
      weight: true,
      age: false,
      glucose: true,
    },

    // HARD STOPS
    hardStops: [
      {
        type: 'max_single_dose',
        value: 30, // Unidades
        unit: 'U',
        message: '❌ DOSIS EXCEDE 30 UNIDADES',
        rationale: 'Dosis >30U requieren revisión médica obligatoria. Riesgo aumentado de hipoglucemia severa.',
      },
      {
        type: 'critical_parameter',
        value: 70, // mg/dL
        unit: 'mg/dL',
        message: '🚨 HIPOGLUCEMIA - NO ADMINISTRAR INSULINA',
        rationale: 'Glucemia <70 mg/dL es contraindicación absoluta. Tratar hipoglucemia primero.',
      },
    ],

    // CONFIGURACIÓN DE INSULINA
    insulinConfig: {
      defaultSensitivityFactor: 50, // 1U baja 50 mg/dL (ajustar por paciente)
      defaultTargetGlucose: 120, // mg/dL
      defaultCarbRatio: 15, // 1U por 15g de CHO
      hypoglycemiaThreshold: 70, // mg/dL
      severeHyperglycemiaThreshold: 300, // mg/dL
    },

    standardPresentation: {
      type: 'injection',
      concentration: 100,
      concentrationUnit: 'U/ml',
      volume: 10,
    },

    clinicalWarnings: [
      '🚨 MEDICAMENTO DE MÁXIMO RIESGO',
      '⚠️ Verificar dosis SIEMPRE con segunda persona',
      '⚠️ Usar jeringa de insulina exclusivamente (NO jeringa común)',
      '⚠️ Diferenciar insulina rápida de NPH y análogos',
      '⚠️ Monitorizar glucemia 2-4 horas post-administración',
      '⚠️ Tener disponible glucagón y dextrosa 50%',
    ],

    monitoringParameters: [
      'Glucemia capilar pre y post-dosis',
      'Signos de hipoglucemia (sudoración, temblor, confusión)',
      'Ingesta de alimentos programada',
      'Sitio de inyección (rotar)',
    ],

    contraindicationsCheck: [
      {
        parameter: 'glucose',
        condition: '<70',
        message: '🚨 CONTRAINDICACIÓN ABSOLUTA - Tratar hipoglucemia',
      },
    ],

    references: [
      'ADA Standards of Medical Care in Diabetes 2024',
      'Insulin dosing guidelines - Endocrine Society',
      'High-Alert Medications - ISMP',
    ],

    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // ============================================================================
  // ATROPINA - Infusión crítica (mcg/kg/min)
  // ============================================================================
  {
    id: 'atropine-infusion-001',
    name: 'Atropina IV (Infusión)',
    activeIngredient: 'Sulfato de atropina',
    riskLevel: 'critical',
    calculationType: 'critical_infusion',

    requiredVariables: {
      weight: true,
      age: true,
      height: false,
    },

    hardStops: [
      {
        type: 'max_rate',
        value: 100, // mcg/kg/min
        unit: 'mcg/kg/min',
        message: '❌ VELOCIDAD DE INFUSIÓN PELIGROSA',
        rationale: 'Velocidades >100 mcg/kg/min pueden causar toxicidad anticolinérgica severa.',
      },
      {
        type: 'max_daily_dose',
        value: 10, // mg
        unit: 'mg/día',
        message: '❌ DOSIS DIARIA EXCESIVA',
        rationale: 'Dosis acumuladas >10mg/día aumentan riesgo de síndrome anticolinérgico.',
      },
    ],

    criticalInfusionConfig: {
      usualDoseRange: {
        min: 1, // mcg/kg/min
        max: 50, // mcg/kg/min
      },
      standardConcentration: {
        drugAmountMg: 10, // 10 mg
        volumeMl: 100, // en 100 ml
      },
      titrationIncrements: 5, // mcg/kg/min
    },

    standardPresentation: {
      type: 'injection',
      concentration: 1,
      concentrationUnit: 'mg/ml',
      volume: 1,
    },

    clinicalWarnings: [
      '🚨 INFUSIÓN DE ALTO RIESGO',
      '⚠️ Titular lentamente - efectos acumulativos',
      '⚠️ Síndrome anticolinérgico: taquicardia, midriasis, retención urinaria, hipertermia',
      '⚠️ Precaución en glaucoma de ángulo cerrado',
      '⚠️ Riesgo de arritmias (taquicardia supraventricular)',
      '⚠️ Atraviesa BHE - puede causar delirio en ancianos',
    ],

    monitoringParameters: [
      'Frecuencia cardíaca continua (ECG)',
      'Presión arterial cada 5-15 min',
      'Temperatura corporal',
      'Diámetro pupilar',
      'Estado mental',
      'Diuresis',
    ],

    references: [
      'Advanced Cardiac Life Support (ACLS) Guidelines',
      'Critical Care Drug Handbook',
      'Toxicology: Anticholinergic Syndrome',
    ],

    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // ============================================================================
  // ADRENALINA/EPINEFRINA - Infusión crítica
  // ============================================================================
  {
    id: 'epinephrine-infusion-001',
    name: 'Adrenalina/Epinefrina IV (Infusión)',
    activeIngredient: 'Epinefrina clorhidrato',
    riskLevel: 'critical',
    calculationType: 'critical_infusion',

    requiredVariables: {
      weight: true,
      age: false,
    },

    hardStops: [
      {
        type: 'max_rate',
        value: 10, // mcg/kg/min (muy alto, fuera de RCP)
        unit: 'mcg/kg/min',
        message: '❌ VELOCIDAD EXTREMADAMENTE ALTA',
        rationale: 'Dosis >10 mcg/kg/min fuera de protocolo. Riesgo de arritmias letales e isquemia miocárdica.',
      },
      {
        type: 'critical_parameter',
        value: 1, // mcg/kg/min
        unit: 'mcg/kg/min',
        message: '⚠️ DOSIS ALTA - Monitoreo intensivo requerido',
        rationale: 'Dosis >1 mcg/kg/min requieren monitorización invasiva y UCI.',
      },
    ],

    criticalInfusionConfig: {
      usualDoseRange: {
        min: 0.01, // mcg/kg/min
        max: 1.0,  // mcg/kg/min (uso NO RCP)
      },
      standardConcentration: {
        drugAmountMg: 4, // 4 mg (4 ampollas de 1mg)
        volumeMl: 250, // en 250 ml
      },
      titrationIncrements: 0.01, // mcg/kg/min
    },

    standardPresentation: {
      type: 'injection',
      concentration: 1,
      concentrationUnit: 'mg/ml',
      volume: 1,
    },

    clinicalWarnings: [
      '🚨 CATECOLAMINA DE ALTO RIESGO',
      '⚠️ Administrar SOLO por vía central (extravasación → necrosis tisular)',
      '⚠️ Incompatible con soluciones alcalinas',
      '⚠️ Riesgo de: taquiarritmias, isquemia miocárdica, HTA severa',
      '⚠️ Titular a menor dosis efectiva',
      '⚠️ Evitar suspensión abrupta (retirar gradualmente)',
      '⚠️ Fotosensible - proteger de la luz',
    ],

    monitoringParameters: [
      'ECG continuo',
      'Presión arterial invasiva (línea arterial)',
      'Saturación de O2 continua',
      'Gasto urinario',
      'Lactato sérico',
      'Estado mental',
      'Perfusión periférica',
      'Sitio de infusión (signos de extravasación)',
    ],

    contraindicationsCheck: [
      {
        parameter: 'heartRate',
        condition: '>150',
        message: 'Taquicardia >150 lpm - evaluar riesgo/beneficio',
      },
    ],

    references: [
      'ACLS Provider Manual - AHA 2024',
      'Vasopressor and Inotrope Management - Intensive Care Medicine',
      'Critical Care Infusion Guidelines',
    ],

    createdAt: new Date(),
    updatedAt: new Date(),
  },

  // ============================================================================
  // VANCOMICINA - Ajuste renal + monitoreo de niveles
  // ============================================================================
  {
    id: 'vancomycin-001',
    name: 'Vancomicina',
    activeIngredient: 'Vancomicina clorhidrato',
    riskLevel: 'high',
    calculationType: 'renal_adjustment',

    requiredVariables: {
      weight: true,
      age: true,
      sex: true,
      serumCreatinine: true,
    },

    hardStops: [
      {
        type: 'max_single_dose',
        value: 2000,
        unit: 'mg',
        message: '❌ DOSIS ÚNICA EXCEDE MÁXIMO',
        rationale: 'Dosis >2g aumentan riesgo de nefrotoxicidad y Red Man Syndrome.',
      },
      {
        type: 'max_daily_dose',
        value: 4000,
        unit: 'mg/día',
        message: '❌ DOSIS DIARIA EXCESIVA',
        rationale: 'Dosis >4g/día requieren monitoreo de niveles valle obligatorio.',
      },
    ],

    renalAdjustment: {
      baseFormula: {
        type: 'mg_per_kg',
        value: 15, // 15 mg/kg/dosis
        frequency: 2, // cada 12 horas
      },

      adjustmentRanges: [
        {
          minClearance: 50,
          maxClearance: 999,
          doseAdjustment: 100,
          frequencyAdjustment: 'cada 12 horas',
        },
        {
          minClearance: 30,
          maxClearance: 50,
          doseAdjustment: 100,
          frequencyAdjustment: 'cada 24 horas',
        },
        {
          minClearance: 10,
          maxClearance: 30,
          doseAdjustment: 100,
          frequencyAdjustment: 'cada 48 horas',
          warning: 'Medir niveles valle antes de tercera dosis',
        },
        {
          minClearance: 0,
          maxClearance: 10,
          doseAdjustment: 50,
          frequencyAdjustment: 'según niveles séricos',
          warning: '⚠️ Requiere monitoreo terapéutico de fármacos (TDM)',
        },
      ],

      requiresMonitoring: [
        'Niveles valle: 10-20 mcg/ml (infecciones graves: 15-20)',
        'Función renal cada 48h',
        'Audición basal y semanal (ototoxicidad)',
      ],
    },

    standardPresentation: {
      type: 'injection',
      concentration: 500,
      concentrationUnit: 'mg/vial',
      volume: 10,
    },

    clinicalWarnings: [
      '⚠️ NEFROTÓXICO - evitar combinación con aminoglucósidos',
      '⚠️ Red Man Syndrome - infundir en mínimo 60 minutos',
      '⚠️ Ototóxico (daño auditivo irreversible)',
      '⚠️ Ajustar por peso REAL en obesos (usar peso ajustado)',
    ],

    monitoringParameters: [
      'Creatinina sérica',
      'Niveles valle de vancomicina',
      'Audiometría (tratamientos >2 semanas)',
      'Hemograma',
    ],

    references: [
      'Vancomycin Therapeutic Guidelines - ASHP 2020',
      'Consensus Review: Vancomycin Monitoring',
    ],

    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

/**
 * Buscar medicamento de alto riesgo por ID
 */
export function getHighRiskMedicationById(id: string): HighRiskMedication | undefined {
  return HIGH_RISK_MEDICATIONS_DB.find(med => med.id === id);
}

/**
 * Buscar medicamentos por tipo de cálculo
 */
export function getHighRiskMedicationsByType(
  type: HighRiskMedication['calculationType']
): HighRiskMedication[] {
  return HIGH_RISK_MEDICATIONS_DB.filter(med => med.calculationType === type);
}

/**
 * Obtener todos los medicamentos de alto riesgo
 */
export function getAllHighRiskMedications(): HighRiskMedication[] {
  return HIGH_RISK_MEDICATIONS_DB;
}
