# 🏗️ Arquitectura del Sistema de Medicamentos de Alto Riesgo

## 📋 Índice

1. [Visión General](#visión-general)
2. [Estructura de Archivos](#estructura-de-archivos)
3. [Flujo de Cálculo](#flujo-de-cálculo)
4. [Tipos de Medicamentos](#tipos-de-medicamentos)
5. [Sistema de Hard Stops](#sistema-de-hard-stops)
6. [Integración con UI](#integración-con-ui)
7. [Testing y Validación](#testing-y-validación)

---

## Visión General

El sistema de medicamentos de alto riesgo es una **extensión modular** del calculador de dosis básico, diseñado para manejar medicamentos que requieren:

### Características Principales

1. **Cálculos Complejos**
   - Ajuste por función renal (Cockcroft-Gault)
   - Corrección dinámica por glucemia (insulina)
   - Conversión mcg/kg/min a ml/h (infusiones)

2. **Validaciones Estrictas**
   - Hard Stops (límites absolutos infranqueables)
   - Variables requeridas obligatorias
   - Contraindicaciones automáticas

3. **Transparencia Total**
   - Explicación paso a paso de cada cálculo
   - Justificación médica de advertencias
   - Trazabilidad completa

4. **Seguridad Multinivel**
   - Bloqueos automáticos
   - Advertencias clínicas contextuales
   - Requerimiento de doble verificación

---

## Estructura de Archivos

```
src/
├── types/
│   └── high-risk-medications.ts          # Definiciones de tipos TypeScript
│
├── data/
│   └── high-risk-medications-database.ts # Base de datos de medicamentos
│
├── utils/
│   ├── high-risk-calculations.ts         # Funciones matemáticas y fórmulas
│   └── high-risk-calculator-engine.ts    # Motor principal de cálculo
│
└── [Futura integración con UI]
    ├── components/
    │   └── high-risk/
    │       ├── RenalFunctionCalculator.tsx
    │       ├── InsulinDoseCalculator.tsx
    │       ├── CriticalInfusionCalculator.tsx
    │       └── HardStopAlert.tsx
    │
    └── pages/
        └── HighRiskMedicationsCalculator.tsx
```

### Descripción de Módulos

#### 1. `types/high-risk-medications.ts`

Define todos los tipos TypeScript:

- `ComplexCalculationType`: Tipos de cálculo soportados
- `HighRiskMedication`: Estructura de medicamento con configuraciones
- `ExtendedPatientData`: Datos del paciente (extiende base)
- `HighRiskCalculationResult`: Resultado con explicaciones
- `HardStop`: Definición de límites de seguridad
- Tipos específicos: `InsulinParameters`, `CriticalInfusionParameters`, etc.

#### 2. `data/high-risk-medications-database.ts`

Base de datos de medicamentos precargados:

- Meropenem (ajuste renal)
- Insulina regular (corrección dinámica)
- Atropina (infusión crítica)
- Adrenalina/Epinefrina (infusión crítica)
- Vancomicina (ajuste renal + monitoreo)

**Funciones de acceso:**
```typescript
getHighRiskMedicationById(id: string)
getHighRiskMedicationsByType(type: ComplexCalculationType)
getAllHighRiskMedications()
```

#### 3. `utils/high-risk-calculations.ts`

Funciones matemáticas puras (sin efectos secundarios):

```typescript
// Función renal
calculateCreatinineClearance(patientData): CreatinineClearance

// Insulina
calculateInsulinDose(params, config): InsulinDoseResult

// Infusiones
calculateCriticalInfusion(params): CriticalInfusionResult

// Ajustes
adjustDoseForRenalFunction(baseDose, clearance, medication)

// Validaciones
validateHardStops(value, type, stops): HardStop | null
```

#### 4. `utils/high-risk-calculator-engine.ts`

Motor principal que orquesta todo el proceso:

```typescript
calculateHighRiskMedication(
  medication: HighRiskMedication,
  patientData: ExtendedPatientData,
  additionalParams?: {
    insulinParams?: InsulinParameters;
    infusionParams?: CriticalInfusionParameters;
  }
): HighRiskCalculationResult
```

**Proceso interno:**
1. Valida variables requeridas
2. Verifica contraindicaciones
3. Ejecuta cálculo según tipo
4. Valida hard stops
5. Genera resultado con explicaciones

---

## Flujo de Cálculo

### Diagrama de Flujo

```
┌─────────────────────────────────┐
│  1. SELECCIÓN DE MEDICAMENTO    │
│     • Meropenem                 │
│     • Insulina                  │
│     • Adrenalina, etc.          │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  2. INGRESO DE DATOS            │
│     • Peso, edad, sexo          │
│     • Creatinina (si aplica)    │
│     • Glucosa (si insulina)     │
│     • Parámetros específicos    │
└────────────┬────────────────────┘
             │
             ▼
┌─────────────────────────────────┐
│  3. VALIDACIÓN DE ENTRADA       │
│     • Variables requeridas?     │ ──NO──┐
│     • Contraindicaciones?       │       │
└────────────┬────────────────────┘       │
             │ SÍ                         │
             ▼                            │
┌─────────────────────────────────┐       │
│  4. CÁLCULO ESPECÍFICO          │       │
│     ┌──────────────────────┐    │       │
│     │ RENAL ADJUSTMENT     │    │       │
│     │  • Calcular ClCr     │    │       │
│     │  • Ajustar dosis     │    │       │
│     └──────────────────────┘    │       │
│     ┌──────────────────────┐    │       │
│     │ DYNAMIC INSULIN      │    │       │
│     │  • Corrección        │    │       │
│     │  • Cobertura CHO     │    │       │
│     └──────────────────────┘    │       │
│     ┌──────────────────────┐    │       │
│     │ CRITICAL INFUSION    │    │       │
│     │  • mcg/kg/min→ml/h   │    │       │
│     └──────────────────────┘    │       │
└────────────┬────────────────────┘       │
             │                            │
             ▼                            │
┌─────────────────────────────────┐       │
│  5. VALIDACIÓN HARD STOPS       │       │
│     • Dosis máxima única?       │ ──EXCEDE──┐
│     • Dosis máxima diaria?      │           │
│     • Parámetros críticos?      │           │
└────────────┬────────────────────┘           │
             │ OK                             │
             ▼                                │
┌─────────────────────────────────┐           │
│  6. GENERACIÓN DE RESULTADO     │           │
│     • Dosis final               │           │
│     • Explicación paso a paso   │           │
│     • Advertencias              │           │
│     • Monitoreo requerido       │           │
└────────────┬────────────────────┘           │
             │                                │
             ▼                                ▼
┌─────────────────────────────────┐  ┌────────────────┐
│  ✅ RESULTADO EXITOSO            │  │  ❌ BLOQUEADO  │
│     • Mostrar dosis             │  │  • Hard Stop   │
│     • Mostrar explicación       │  │  • Mensaje     │
│     • Advertencias              │  │  • Rationale   │
└─────────────────────────────────┘  └────────────────┘
```

---

## Tipos de Medicamentos

### 1. Medicamentos con Ajuste Renal (`renal_adjustment`)

**Ejemplos:** Meropenem, Vancomicina, Gentamicina

**Flujo:**
```typescript
Entrada:
  • Peso, edad, sexo
  • Creatinina sérica (mg/dL)

Cálculo:
  1. ClCr = Cockcroft-Gault
  2. Dosis base = fórmula estándar (mg/kg, fijo, etc.)
  3. Ajuste = buscar rango de ClCr en tabla
  4. Dosis final = base × factor de ajuste

Salida:
  • Dosis ajustada (mg)
  • Frecuencia ajustada (ej. c/12h → c/24h)
  • ClCr y categoría renal
  • Advertencias según severidad
```

**Configuración en DB:**

```typescript
{
  calculationType: 'renal_adjustment',
  renalAdjustment: {
    baseFormula: {
      type: 'mg_per_kg',
      value: 20,         // 20 mg/kg
      frequency: 3,      // cada 8h
    },
    adjustmentRanges: [
      {
        minClearance: 50,
        maxClearance: 999,
        doseAdjustment: 100,  // 100% de la dosis
        frequencyAdjustment: 'cada 8 horas',
      },
      {
        minClearance: 30,
        maxClearance: 50,
        doseAdjustment: 100,
        frequencyAdjustment: 'cada 12 horas',  // Aumentar intervalo
      },
      {
        minClearance: 10,
        maxClearance: 30,
        doseAdjustment: 50,   // 50% de la dosis
        frequencyAdjustment: 'cada 12 horas',
        warning: '⚠️ Insuficiencia renal severa',
      },
      // ...
    ],
  },
}
```

### 2. Medicamentos de Ajuste Dinámico (`dynamic_insulin`)

**Ejemplos:** Insulina Regular, Insulina Lispro

**Flujo:**
```typescript
Entrada:
  • Peso
  • Glucemia actual (mg/dL)
  • Glucemia objetivo (mg/dL)
  • Factor de sensibilidad (mg/dL por unidad)
  • Relación I:CHO (opcional)
  • Carbohidratos a comer (opcional)

Cálculo:
  1. Validar hipoglucemia (< 70 mg/dL) → BLOQUEAR
  2. Dosis corrección = (glucosa actual - objetivo) / factor sensibilidad
  3. Dosis alimentos = carbohidratos / relación I:CHO
  4. Dosis total = corrección + alimentos
  5. Redondear a 0.5 U

Salida:
  • Dosis corrección (U)
  • Dosis alimentos (U)
  • Dosis total (U)
  • Advertencias si glucosa muy alta/baja o dosis alta
```

**Configuración en DB:**

```typescript
{
  calculationType: 'dynamic_insulin',
  insulinConfig: {
    defaultSensitivityFactor: 50,     // 1U baja 50 mg/dL
    defaultTargetGlucose: 120,        // mg/dL
    defaultCarbRatio: 15,             // 1U por 15g CHO
    hypoglycemiaThreshold: 70,        // Bloqueo <70
    severeHyperglycemiaThreshold: 300, // Advertencia >300
  },
  hardStops: [
    {
      type: 'max_single_dose',
      value: 30,  // Unidades
      message: '❌ DOSIS EXCEDE 30 UNIDADES',
      rationale: 'Requiere revisión médica...',
    },
    {
      type: 'critical_parameter',
      value: 70,  // mg/dL
      message: '🚨 HIPOGLUCEMIA - NO ADMINISTRAR',
      rationale: 'Contraindicación absoluta',
    },
  ],
}
```

### 3. Infusiones Críticas (`critical_infusion`)

**Ejemplos:** Adrenalina, Noradrenalina, Atropina, Dobutamina

**Flujo:**
```typescript
Entrada:
  • Peso (kg)
  • Dosis deseada (mcg/kg/min)
  • Concentración de la mezcla:
    - Cantidad de fármaco (mg)
    - Volumen total (ml)

Cálculo:
  1. Concentración real = mg fármaco / ml solución
  2. Dosis total/min = dosis × peso (mcg/min)
  3. Convertir mcg/min → mg/min → mg/h
  4. Velocidad = (mg/h) / (concentración mg/ml) → ml/h

Salida:
  • Velocidad de bomba (ml/h)
  • Verificación: mcg/kg/min
  • Dosis diaria total (mg)
  • Advertencias según velocidad/dosis
```

**Configuración en DB:**

```typescript
{
  calculationType: 'critical_infusion',
  criticalInfusionConfig: {
    usualDoseRange: {
      min: 0.01,  // mcg/kg/min
      max: 1.0,
    },
    standardConcentration: {
      drugAmountMg: 4,    // 4 mg
      volumeMl: 250,      // en 250 ml
    },
    titrationIncrements: 0.01,  // Ajustes de 0.01 mcg/kg/min
  },
  hardStops: [
    {
      type: 'max_rate',
      value: 10,  // mcg/kg/min
      message: '❌ VELOCIDAD EXTREMADAMENTE ALTA',
      rationale: 'Riesgo de arritmias letales...',
    },
  ],
}
```

---

## Sistema de Hard Stops

### ¿Qué es un Hard Stop?

Un **Hard Stop** es un **límite absoluto** que **bloquea el cálculo** si se excede. No es una advertencia ignorable, sino una barrera de seguridad.

### Tipos de Hard Stops

```typescript
type HardStopType =
  | 'max_single_dose'      // Dosis máxima por administración
  | 'max_daily_dose'       // Dosis máxima en 24 horas
  | 'max_rate'             // Velocidad máxima de infusión
  | 'critical_parameter';  // Parámetro vital crítico
```

### Ejemplo de Implementación

```typescript
const hardStops: HardStop[] = [
  {
    type: 'max_single_dose',
    value: 2000,  // mg
    unit: 'mg',
    message: '❌ DOSIS ÚNICA EXCEDE EL MÁXIMO PERMITIDO',
    rationale: 'Dosis >2g aumentan riesgo de convulsiones sin mejorar eficacia.',
  },
  {
    type: 'critical_parameter',
    value: 70,  // mg/dL
    unit: 'mg/dL',
    message: '🚨 HIPOGLUCEMIA - NO ADMINISTRAR INSULINA',
    rationale: 'Contraindicación absoluta. Tratar hipoglucemia primero.',
  },
];
```

### Manejo en el Código

```typescript
// En el motor de cálculo
const hardStopViolated = validateHardStops(
  calculatedDose,
  'max_single_dose',
  medication.hardStops
);

if (hardStopViolated) {
  return {
    success: false,
    hardStopViolated: {
      stop: hardStopViolated,
      calculatedValue: calculatedDose,
      isBlocked: true,
    },
    calculationSteps: [...],
    safetyWarnings: [
      hardStopViolated.message,
      hardStopViolated.rationale,
    ],
    // ...
  };
}
```

### En la UI (futuro)

```tsx
{!result.success && result.hardStopViolated && (
  <HardStopAlert
    stop={result.hardStopViolated.stop}
    calculatedValue={result.hardStopViolated.calculatedValue}
    onAcknowledge={() => {
      // Usuario debe reconocer, pero NO puede proceder
      // Solo opciones: modificar datos o cancelar
    }}
  />
)}
```

---

## Integración con UI

### Componentes Propuestos

#### 1. Selector de Medicamento de Alto Riesgo

```tsx
import { getAllHighRiskMedications } from '@/data/high-risk-medications-database';

export function HighRiskMedicationSelector() {
  const medications = getAllHighRiskMedications();

  return (
    <Select>
      {medications.map(med => (
        <option key={med.id} value={med.id}>
          {med.name}
          {med.riskLevel === 'critical' && ' 🚨'}
        </option>
      ))}
    </Select>
  );
}
```

#### 2. Formulario Dinámico según Variables Requeridas

```tsx
export function DynamicPatientDataForm({ medication }: Props) {
  const { requiredVariables } = medication;

  return (
    <form>
      {/* Siempre mostrar peso */}
      {requiredVariables.weight && <WeightInput />}

      {/* Condicionales */}
      {requiredVariables.serumCreatinine && (
        <>
          <CreatinineInput />
          <AgeInput />
          <SexSelect />
        </>
      )}

      {requiredVariables.glucose && (
        <GlucoseInput />
      )}

      {/* Parámetros específicos de insulina */}
      {medication.calculationType === 'dynamic_insulin' && (
        <InsulinParametersForm config={medication.insulinConfig} />
      )}

      {/* Parámetros de infusión */}
      {medication.calculationType === 'critical_infusion' && (
        <InfusionParametersForm config={medication.criticalInfusionConfig} />
      )}
    </form>
  );
}
```

#### 3. Componente de Resultado con Explicación

```tsx
export function HighRiskCalculationResult({ result }: Props) {
  if (!result.success) {
    return <HardStopAlert {...result.hardStopViolated} />;
  }

  return (
    <div>
      {/* Dosis Final - Destacada */}
      <Card className="bg-green-50 border-green-300">
        <h2>💊 DOSIS CALCULADA</h2>
        <p className="text-4xl font-bold">
          {result.finalDose?.amount} {result.finalDose?.unit}
        </p>
        <p>{result.finalDose?.frequency}</p>
      </Card>

      {/* Función Renal (si aplica) */}
      {result.renalFunction && (
        <RenalFunctionDisplay clearance={result.renalFunction} />
      )}

      {/* Resultado de Insulina (si aplica) */}
      {result.insulinResult && (
        <InsulinDoseBreakdown result={result.insulinResult} />
      )}

      {/* Explicación Paso a Paso */}
      <Card title="📝 Explicación del Cálculo">
        <pre className="whitespace-pre-wrap font-mono text-sm">
          {result.calculationSteps.join('\n')}
        </pre>
      </Card>

      {/* Advertencias de Seguridad */}
      {result.safetyWarnings.length > 0 && (
        <Card className="bg-yellow-50 border-yellow-300">
          <h3>⚠️ ADVERTENCIAS</h3>
          <ul>
            {result.safetyWarnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </Card>
      )}

      {/* Monitoreo Requerido */}
      <Card title="📊 Monitoreo Requerido">
        <ul>
          {result.monitoringRequired.map((param, i) => (
            <li key={i}>• {param}</li>
          ))}
        </ul>
      </Card>

      {/* Requerimientos de Revisión */}
      {(result.requiresPharmacistReview || result.requiresPhysicianConfirmation) && (
        <Card className="bg-blue-50">
          <h3>✅ Verificación Requerida</h3>
          {result.requiresPharmacistReview && (
            <p>□ Revisión por Farmacéutico</p>
          )}
          {result.requiresPhysicianConfirmation && (
            <p>□ Confirmación por Médico</p>
          )}
        </Card>
      )}
    </div>
  );
}
```

---

## Testing y Validación

### Tests Unitarios Esenciales

```typescript
// tests/high-risk-calculations.test.ts

describe('Cockcroft-Gault Calculation', () => {
  it('should calculate correct ClCr for male patient', () => {
    const patient: ExtendedPatientData = {
      weight: 70,
      weightUnit: 'kg',
      age: 50,
      ageUnit: 'years',
      sex: 'male',
      serumCreatinine: 1.0,
    };

    const result = calculateCreatinineClearance(patient);

    // (140-50) × 70 / (72 × 1.0) = 87.5 ml/min
    expect(result.value).toBeCloseTo(87.5, 1);
    expect(result.category).toBe('normal');
  });

  it('should apply 0.85 factor for female patients', () => {
    const patient: ExtendedPatientData = {
      weight: 70,
      weightUnit: 'kg',
      age: 50,
      ageUnit: 'years',
      sex: 'female',
      serumCreatinine: 1.0,
    };

    const result = calculateCreatinineClearance(patient);

    // 87.5 × 0.85 = 74.4 ml/min
    expect(result.value).toBeCloseTo(74.4, 1);
  });
});

describe('Insulin Dose Calculation', () => {
  it('should block calculation if glucose < 70', () => {
    const params: InsulinParameters = {
      currentGlucose: 65,  // Hipoglucemia
      targetGlucose: 120,
      sensitivityFactor: 50,
    };

    const config = {
      hypoglycemiaThreshold: 70,
      // ...
    };

    const result = calculateInsulinDose(params, config);

    expect(result.totalDose).toBe(0);
    expect(result.warnings).toContain(expect.stringMatching(/HIPOGLUCEMIA/));
  });

  it('should calculate correction dose correctly', () => {
    const params: InsulinParameters = {
      currentGlucose: 220,
      targetGlucose: 120,
      sensitivityFactor: 50,  // 1U baja 50 mg/dL
    };

    const result = calculateInsulinDose(params, mockConfig);

    // (220 - 120) / 50 = 2 U
    expect(result.correctionDose).toBe(2);
  });
});

describe('Hard Stops', () => {
  it('should block if single dose exceeds maximum', () => {
    const medication = getMedicationWithHardStop({
      type: 'max_single_dose',
      value: 2000,
    });

    const patientData = { weight: 150, weightUnit: 'kg', ... };

    const result = calculateHighRiskMedication(medication, patientData);

    expect(result.success).toBe(false);
    expect(result.hardStopViolated).toBeDefined();
    expect(result.hardStopViolated?.stop.type).toBe('max_single_dose');
  });
});
```

### Tests de Integración

```typescript
describe('Meropenem Full Calculation', () => {
  it('should adjust dose for severe renal impairment', () => {
    const meropenem = getHighRiskMedicationById('meropenem-001');

    const patient: ExtendedPatientData = {
      weight: 70,
      weightUnit: 'kg',
      age: 75,
      ageUnit: 'years',
      sex: 'male',
      serumCreatinine: 3.5,  // Insuficiencia severa
    };

    const result = calculateHighRiskMedication(meropenem!, patient);

    expect(result.success).toBe(true);
    expect(result.renalFunction?.value).toBeLessThan(30);
    expect(result.renalFunction?.category).toBe('severe');

    // Dosis debe estar reducida
    const baseDose = 20 * 70; // 1400 mg
    expect(result.finalDose?.amount).toBeLessThan(baseDose);

    expect(result.requiresPhysicianConfirmation).toBe(true);
  });
});
```

### Validación Clínica

Antes de usar en producción, validar con:

1. **Farmacéutico Clínico**: Revisar fórmulas y rangos de ajuste
2. **Médico Especialista**: Validar hard stops y advertencias
3. **Casos Reales**: Comparar con cálculos manuales de casos documentados
4. **Guías Clínicas**: Verificar contra protocolos institucionales

---

## Extensibilidad

### Agregar Nuevo Medicamento

1. Definir en `high-risk-medications-database.ts`:

```typescript
{
  id: 'gentamicin-001',
  name: 'Gentamicina',
  activeIngredient: 'Gentamicina sulfato',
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
      value: 5,  // mg/kg
      unit: 'mg/kg',
      message: '❌ Dosis >5 mg/kg aumenta ototoxicidad',
      rationale: 'Dosis única máxima: 5 mg/kg',
    },
  ],

  renalAdjustment: {
    baseFormula: {
      type: 'mg_per_kg',
      value: 5,  // 5 mg/kg
      frequency: 1,  // cada 24h
    },
    adjustmentRanges: [
      // Definir rangos...
    ],
  },

  // ...
}
```

2. Si requiere nueva lógica de cálculo, extender `high-risk-calculator-engine.ts`

### Agregar Nuevo Tipo de Cálculo

1. Agregar tipo en `types/high-risk-medications.ts`:

```typescript
export type ComplexCalculationType =
  | 'renal_adjustment'
  | 'dynamic_insulin'
  | 'critical_infusion'
  | 'pediatric_bsa'       // ⬅️ NUEVO: Superficie corporal pediátrica
  | 'weight_based_strict';
```

2. Crear función de cálculo en `high-risk-calculations.ts`:

```typescript
export function calculatePediatricBSADose(
  patientData: ExtendedPatientData,
  medication: HighRiskMedication
): DoseCalculation {
  // Fórmula de Mosteller: BSA = √[(altura × peso) / 3600]
  // ...
}
```

3. Agregar case en el switch de `high-risk-calculator-engine.ts`

---

## Próximos Pasos

### Implementación Inmediata

1. ✅ Tipos TypeScript definidos
2. ✅ Funciones de cálculo implementadas
3. ✅ Base de datos de medicamentos
4. ✅ Motor de cálculo completo
5. ✅ Documentación de ejemplos

### Pendiente

1. ⏳ Tests unitarios
2. ⏳ Integración con UI React
3. ⏳ Persistencia de cálculos en localStorage
4. ⏳ Exportar resultados a PDF
5. ⏳ Sistema de auditoría (log de cálculos)

### Recomendaciones de Implementación UI

1. **Flujo Wizard de 3 Pasos**:
   - Paso 1: Seleccionar medicamento
   - Paso 2: Ingresar datos del paciente
   - Paso 3: Ver resultado y explicación

2. **Validación en Tiempo Real**:
   - Mostrar advertencias mientras el usuario escribe
   - Deshabilitar botón "Calcular" si faltan datos obligatorios

3. **Confirmación de Seguridad**:
   - Checkbox: "He revisado los datos ingresados"
   - Checkbox: "Comprendo las advertencias de seguridad"

4. **Impresión/Exportación**:
   - Generar PDF con toda la información
   - Incluir timestamp y usuario que realizó el cálculo

---

*Última actualización: 2024*
*Autor: Sistema de Cálculo de Alto Riesgo*
