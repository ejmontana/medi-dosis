# 📘 Ejemplos de Uso - Sistema de Medicamentos de Alto Riesgo

## ⚠️ ADVERTENCIA IMPORTANTE

**Este sistema es una herramienta de apoyo clínico, NO reemplaza el juicio médico profesional.**

- ✅ Validar SIEMPRE los cálculos con un segundo profesional
- ✅ Revisar protocolos institucionales vigentes
- ✅ Consultar al farmacéutico clínico en casos complejos
- ✅ Documentar todas las decisiones de dosificación

---

## 📋 Índice de Ejemplos

1. [Meropenem - Ajuste Renal](#ejemplo-1-meropenem)
2. [Insulina Regular - Corrección de Hiperglucemia](#ejemplo-2-insulina)
3. [Adrenalina - Infusión Crítica](#ejemplo-3-adrenalina)
4. [Manejo de Hard Stops (Bloqueos)](#ejemplo-4-hard-stops)

---

## Ejemplo 1: MEROPENEM - Ajuste por Función Renal

### 📊 Caso Clínico

**Paciente:**
- Mujer, 68 años
- Peso: 55 kg
- Creatinina sérica: 2.1 mg/dL
- Diagnóstico: Neumonía nosocomial por Pseudomonas aeruginosa

**Indicación:** Meropenem 1g IV cada 8 horas (dosis estándar)

### 💻 Código de Ejemplo

```typescript
import { getHighRiskMedicationById } from './data/high-risk-medications-database';
import { calculateHighRiskMedication } from './utils/high-risk-calculator-engine';
import type { ExtendedPatientData } from './types/high-risk-medications';

// 1. Obtener el medicamento
const meropenem = getHighRiskMedicationById('meropenem-001');

if (!meropenem) {
  throw new Error('Medicamento no encontrado');
}

// 2. Definir datos del paciente
const patientData: ExtendedPatientData = {
  weight: 55,
  weightUnit: 'kg',
  age: 68,
  ageUnit: 'years',
  sex: 'female',
  serumCreatinine: 2.1,  // ⚠️ ELEVADA - requiere ajuste
};

// 3. Ejecutar cálculo
const result = calculateHighRiskMedication(meropenem, patientData);

// 4. Interpretar resultado
if (!result.success) {
  console.error('❌ CÁLCULO BLOQUEADO');
  console.error(result.hardStopViolated?.stop.message);
  console.error(result.safetyWarnings);
} else {
  console.log('✅ CÁLCULO EXITOSO');
  console.log('\n📋 FUNCIÓN RENAL:');
  console.log(`ClCr: ${result.renalFunction?.value} ml/min`);
  console.log(`Categoría: ${result.renalFunction?.category}`);

  console.log('\n💊 DOSIS AJUSTADA:');
  console.log(`Dosis: ${result.finalDose?.amount} ${result.finalDose?.unit}`);
  console.log(`Frecuencia: ${result.finalDose?.frequency}`);

  console.log('\n📝 EXPLICACIÓN PASO A PASO:');
  result.calculationSteps.forEach(step => console.log(step));

  console.log('\n⚠️ ADVERTENCIAS:');
  result.safetyWarnings.forEach(warning => console.log(warning));

  console.log('\n📊 MONITOREO REQUERIDO:');
  result.monitoringRequired.forEach(param => console.log(`• ${param}`));
}
```

### 📊 Resultado Esperado

```
✅ CÁLCULO EXITOSO

📋 FUNCIÓN RENAL:
ClCr: 24.3 ml/min
Categoría: severe (Insuficiencia renal severa)

💊 DOSIS AJUSTADA:
Dosis: 550 mg
Frecuencia: cada 12 horas

📝 EXPLICACIÓN COMPLETA:
════════════════════════════════════════
PASO 1: EVALUACIÓN DE FUNCIÓN RENAL
════════════════════════════════════════
Fórmula de Cockcroft-Gault:
ClCr = [(140 - edad) × peso × 0.85] / (72 × Cr sérica)

Datos del paciente:
• Edad: 68.0 años
• Peso: 55.0 kg
• Creatinina sérica: 2.1 mg/dL
• Sexo: Femenino

Paso 1: 140 - 68.0 = 72.0
Paso 2: 72.0 × 55.0 = 3960.0
Paso 3: 72 × 2.1 = 151.2
Paso 4: 3960.0 / 151.2 = 26.2
Paso 5: 26.2 × 0.85 (factor mujer) = 22.3

✅ RESULTADO: 24.3 ml/min
📊 Categoría: Insuficiencia renal severa (ERC estadio 4)

════════════════════════════════════════
PASO 2: CÁLCULO DE DOSIS BASE
════════════════════════════════════════
Fórmula: 20 mg/kg
Cálculo: 20 × 55.0 kg = 1100.0 mg
✅ Dosis base calculada: 1100.0 mg

════════════════════════════════════════
PASO 3: AJUSTE POR FUNCIÓN RENAL
════════════════════════════════════════
🔍 AJUSTE POR FUNCIÓN RENAL
Aclaramiento de creatinina: 24.3 ml/min

Rango aplicable: 10-30 ml/min
Factor de ajuste: 50%

Dosis ajustada: 1100 × 0.5 = 550.00 mg
Frecuencia ajustada: cada 12 horas

⚠️ ADVERTENCIAS:
• ⚠️ Insuficiencia renal severa - reducir dosis y aumentar intervalo
• 📊 Monitorear: Función renal (creatinina) cada 48-72h
• 📊 Monitorear: Signos de neurotoxicidad (temblor, convulsiones)

💊 DOSIS: 550 mg
⏰ FRECUENCIA: cada 12 horas
📊 DOSIS DIARIA TOTAL: 1100 mg

✅ Requiere revisión farmacéutica: Sí
✅ Requiere confirmación médica: Sí
```

---

## Ejemplo 2: INSULINA REGULAR - Corrección de Hiperglucemia

### 📊 Caso Clínico

**Paciente:**
- Hombre, 45 años, diabético tipo 2
- Peso: 85 kg
- Glucemia actual: 280 mg/dL (hiperglucemia)
- Va a comer: 60g de carbohidratos

**Indicación:** Calcular dosis de corrección + cobertura de alimentos

### 💻 Código de Ejemplo

```typescript
import { getHighRiskMedicationById } from './data/high-risk-medications-database';
import { calculateHighRiskMedication } from './utils/high-risk-calculator-engine';
import type { ExtendedPatientData, InsulinParameters } from './types/high-risk-medications';

// 1. Obtener medicamento
const insulin = getHighRiskMedicationById('insulin-rapid-001');

// 2. Datos del paciente
const patientData: ExtendedPatientData = {
  weight: 85,
  weightUnit: 'kg',
  age: 45,
  ageUnit: 'years',
  glucose: 280,  // mg/dL - hiperglucemia
};

// 3. Parámetros de insulina (personalizados por médico)
const insulinParams: InsulinParameters = {
  currentGlucose: 280,        // mg/dL actual
  targetGlucose: 120,         // mg/dL objetivo
  sensitivityFactor: 40,      // 1U baja 40 mg/dL (calculado: 1800/TDD)
  carbRatio: 12,              // 1U por 12g de CHO
  carbsToEat: 60,             // gramos de carbohidratos
};

// 4. Ejecutar cálculo
const result = calculateHighRiskMedication(
  insulin!,
  patientData,
  { insulinParams }
);

// 5. Mostrar resultado
if (result.success && result.insulinResult) {
  console.log('💉 DOSIS DE INSULINA CALCULADA');
  console.log('═══════════════════════════════\n');

  console.log('📊 COMPONENTES DE LA DOSIS:');
  console.log(`• Corrección: ${result.insulinResult.correctionDose} U`);
  console.log(`• Alimentos: ${result.insulinResult.mealDose} U`);
  console.log(`• TOTAL: ${result.insulinResult.totalDose} U\n`);

  console.log('📝 EXPLICACIÓN:');
  result.insulinResult.explanation.forEach(line => console.log(line));

  if (result.insulinResult.warnings.length > 0) {
    console.log('\n⚠️ ADVERTENCIAS:');
    result.insulinResult.warnings.forEach(w => console.log(w));
  }

  console.log('\n✅ INSTRUCCIONES:');
  console.log(result.finalDose?.administrationInstructions);

  console.log('\n📊 MONITOREO:');
  result.monitoringRequired.forEach(m => console.log(`• ${m}`));
}
```

### 📊 Resultado Esperado

```
💉 DOSIS DE INSULINA CALCULADA
═══════════════════════════════

📊 COMPONENTES DE LA DOSIS:
• Corrección: 4.0 U
• Alimentos: 5.0 U
• TOTAL: 9.0 U

📝 EXPLICACIÓN COMPLETA:

💉 CÁLCULO DE DOSIS DE INSULINA

1️⃣ DOSIS DE CORRECCIÓN:
Glucemia actual: 280 mg/dL
Glucemia objetivo: 120 mg/dL
Factor de sensibilidad: 40 mg/dL por unidad

Diferencia: 280 - 120 = 160 mg/dL
Dosis de corrección: 160 / 40 = 4.0 U
✅ Dosis de corrección redondeada: 4.0 U

2️⃣ DOSIS PARA COBERTURA DE CARBOHIDRATOS:
Carbohidratos a consumir: 60 g
Relación I:CHO: 1 unidad por 12 g de CHO

Dosis para alimentos: 60 / 12 = 5.0 U
✅ Dosis para alimentos redondeada: 5.0 U

3️⃣ DOSIS TOTAL:
4.0 U (corrección) + 5.0 U (alimentos) = 9.0 U

💉 DOSIS FINAL: 9.0 UNIDADES

✅ INSTRUCCIONES:
Administrar 9 unidades de insulina vía subcutánea

📊 MONITOREO:
• Glucemia capilar pre y post-dosis
• Signos de hipoglucemia (sudoración, temblor, confusión)
• Ingesta de alimentos programada
• Sitio de inyección (rotar)

⚠️ IMPORTANTE:
• Verificar dosis con segunda persona
• Usar jeringa de insulina (NO jeringa común)
• Administrar inmediatamente antes de comer
• Verificar glucemia 2-4h después
```

---

## Ejemplo 3: ADRENALINA - Infusión Crítica

### 📊 Caso Clínico

**Paciente:**
- Hombre, 75 kg
- Shock séptico refractario a líquidos
- PAM: 55 mmHg (objetivo: >65 mmHg)

**Indicación:** Adrenalina en infusión continua a 0.1 mcg/kg/min

### 💻 Código de Ejemplo

```typescript
import { getHighRiskMedicationById } from './data/high-risk-medications-database';
import { calculateHighRiskMedication } from './utils/high-risk-calculator-engine';
import type {
  ExtendedPatientData,
  CriticalInfusionParameters
} from './types/high-risk-medications';

// 1. Obtener medicamento
const epinephrine = getHighRiskMedicationById('epinephrine-infusion-001');

// 2. Datos del paciente
const patientData: ExtendedPatientData = {
  weight: 75,
  weightUnit: 'kg',
  age: 55,
  ageUnit: 'years',
};

// 3. Parámetros de la mezcla e infusión
const infusionParams: CriticalInfusionParameters = {
  patientWeightKg: 75,
  doseMcgKgMin: 0.1,          // Dosis deseada

  // Mezcla estándar: 4mg en 250ml
  concentrationMgMl: 0.016,   // 4mg / 250ml = 0.016 mg/ml
  volumeMl: 250,
  drugAmountMg: 4,            // 4 ampollas de 1mg c/u
};

// 4. Ejecutar cálculo
const result = calculateHighRiskMedication(
  epinephrine!,
  patientData,
  { infusionParams }
);

// 5. Mostrar resultado
if (result.success && result.infusionResult) {
  console.log('💧 CÁLCULO DE INFUSIÓN CRÍTICA');
  console.log('═══════════════════════════════\n');

  console.log('📋 CONFIGURACIÓN DE LA BOMBA:');
  console.log(`🎯 VELOCIDAD: ${result.infusionResult.rateMLHour} ml/h\n`);

  console.log('📊 VERIFICACIÓN:');
  console.log(`• Dosis: ${result.infusionResult.rateMcgKgMin} mcg/kg/min`);
  console.log(`• Total: ${result.infusionResult.rateMcgMin} mcg/min`);
  console.log(`• Dosis 24h: ${result.infusionResult.totalDailyDoseMg} mg/día\n`);

  console.log('📝 CÁLCULO DETALLADO:');
  result.infusionResult.explanation.forEach(line => console.log(line));

  console.log('\n⚠️ ADVERTENCIAS CRÍTICAS:');
  result.safetyWarnings.forEach(w => console.log(w));

  console.log('\n📊 MONITOREO INTENSIVO:');
  result.monitoringRequired.forEach(m => console.log(`• ${m}`));
}
```

### 📊 Resultado Esperado

```
💧 CÁLCULO DE INFUSIÓN CRÍTICA
═══════════════════════════════

📋 CONFIGURACIÓN DE LA BOMBA:
🎯 VELOCIDAD: 28.13 ml/h

📊 VERIFICACIÓN:
• Dosis: 0.1 mcg/kg/min
• Total: 7.5 mcg/min
• Dosis 24h: 10.8 mg/día

📝 CÁLCULO COMPLETO:

💧 CÁLCULO DE INFUSIÓN CRÍTICA

📋 DATOS DE LA MEZCLA:
Fármaco: 4 mg en 250 ml
Concentración: 4 / 250 = 0.016 mg/ml

📋 DATOS DEL PACIENTE:
Peso: 75 kg
Dosis deseada: 0.1 mcg/kg/min

🧮 CÁLCULO PASO A PASO:

1. Dosis total por minuto:
   0.1 mcg/kg/min × 75 kg = 7.50 mcg/min

2. Convertir a mg/min:
   7.50 mcg/min ÷ 1000 = 0.0075 mg/min

3. Convertir a mg/hora:
   0.0075 mg/min × 60 = 0.450 mg/h

4. Calcular velocidad en ml/h:
   0.450 mg/h ÷ 0.016 mg/ml = 28.13 ml/h

📊 DOSIS DIARIA TOTAL:
   0.450 mg/h × 24 h = 10.80 mg/día

✅ VELOCIDAD DE INFUSIÓN: 28.13 ml/h

⚠️ ADVERTENCIAS CRÍTICAS:
• 🚨 CATECOLAMINA DE ALTO RIESGO
• ⚠️ Administrar SOLO por vía central (extravasación → necrosis tisular)
• ⚠️ Incompatible con soluciones alcalinas
• ⚠️ Riesgo de: taquiarritmias, isquemia miocárdica, HTA severa
• ⚠️ Titular a menor dosis efectiva
• ⚠️ Evitar suspensión abrupta (retirar gradualmente)
• ⚠️ Fotosensible - proteger de la luz

📊 MONITOREO INTENSIVO REQUERIDO:
• ECG continuo
• Presión arterial invasiva (línea arterial)
• Saturación de O2 continua
• Gasto urinario
• Lactato sérico
• Estado mental
• Perfusión periférica
• Sitio de infusión (signos de extravasación)

✅ Requiere UCI y monitoreo hemodinámico continuo
```

---

## Ejemplo 4: HARD STOPS - Manejo de Bloqueos de Seguridad

### 📊 Caso: Dosis de Meropenem Excesiva

```typescript
// Intentar calcular una dosis peligrosa
const patientData: ExtendedPatientData = {
  weight: 120,  // Paciente obeso
  weightUnit: 'kg',
  age: 35,
  ageUnit: 'years',
  sex: 'male',
  serumCreatinine: 0.9,  // Función renal normal
};

const meropenem = getHighRiskMedicationById('meropenem-001');
const result = calculateHighRiskMedication(meropenem!, patientData);

// El cálculo intentará: 20 mg/kg × 120 kg = 2400 mg
// HARD STOP: Máximo 2000 mg por dosis

if (!result.success && result.hardStopViolated) {
  console.log('🚨 HARD STOP ACTIVADO\n');
  console.log('❌ BLOQUEO DE SEGURIDAD');
  console.log(`Tipo: ${result.hardStopViolated.stop.type}`);
  console.log(`Valor calculado: ${result.hardStopViolated.calculatedValue} mg`);
  console.log(`Límite máximo: ${result.hardStopViolated.stop.value} mg\n`);

  console.log('📋 MENSAJE:');
  console.log(result.hardStopViolated.stop.message);
  console.log('\n📚 JUSTIFICACIÓN:');
  console.log(result.hardStopViolated.stop.rationale);

  console.log('\n✅ ACCIÓN RECOMENDADA:');
  console.log('• Usar dosis máxima de 2000 mg');
  console.log('• Considerar usar 2000 mg cada 8h en lugar de aumentar dosis única');
  console.log('• Consultar con Infectología/Farmacia si requiere dosis mayores');
}
```

### Resultado:

```
🚨 HARD STOP ACTIVADO

❌ BLOQUEO DE SEGURIDAD
Tipo: max_single_dose
Valor calculado: 2400 mg
Límite máximo: 2000 mg

📋 MENSAJE:
❌ DOSIS ÚNICA EXCEDE EL MÁXIMO PERMITIDO

📚 JUSTIFICACIÓN:
Dosis única máxima: 2g (2000mg). Dosis mayores no mejoran eficacia
y aumentan riesgo de convulsiones.

✅ ACCIÓN RECOMENDADA:
• Usar dosis máxima de 2000 mg
• Considerar usar 2000 mg cada 8h en lugar de aumentar dosis única
• Consultar con Infectología/Farmacia si requiere dosis mayores

✅ Requiere revisión obligatoria con farmacéutico y médico
```

---

## 🔍 Validación de Resultados

### Checklist de Seguridad

Antes de administrar cualquier dosis calculada por el sistema:

- [ ] **Doble verificación**: Segunda persona revisa el cálculo
- [ ] **Coherencia clínica**: La dosis tiene sentido para la condición del paciente
- [ ] **Parámetros actualizados**: Todos los valores (peso, creatinina, glucosa) son recientes
- [ ] **Explicación revisada**: Se entiende el razonamiento del cálculo
- [ ] **Monitoreo planificado**: Se conocen los parámetros a vigilar
- [ ] **Contingencias preparadas**: Disponibilidad de antídotos/reversores si aplica

### Cuándo Consultar Obligatoriamente

🚨 **Consulta INMEDIATA con Farmacéutico/Médico si:**

- El sistema bloquea el cálculo (Hard Stop)
- Función renal <30 ml/min
- Dosis de insulina >20 unidades
- Infusiones >1 mcg/kg/min (vasopresores)
- Paciente pediátrico, embarazada, geriátrico frágil
- Múltiples medicamentos nefrotóxicos/hepatotóxicos
- Dudas sobre interacciones medicamentosas

---

## 📚 Referencias Clínicas

1. **Lexi-Comp Drug Information Handbook** (2024)
2. **Sanford Guide to Antimicrobial Therapy** (2024)
3. **ADA Standards of Medical Care in Diabetes** (2024)
4. **ACLS Provider Manual** - American Heart Association
5. **ISMP High-Alert Medications List**
6. **UpToDate** - Dosing calculators and renal adjustment

---

## ⚖️ Disclaimer Legal

Este sistema es una **herramienta educativa y de apoyo clínico**.

- NO sustituye el criterio médico profesional
- NO garantiza resultados clínicos específicos
- Los desarrolladores NO asumen responsabilidad por decisiones clínicas
- Cada institución debe validar los cálculos según sus protocolos
- El usuario final es responsable de verificar toda información

**SIEMPRE consulte las guías y protocolos de su institución.**

---

*Última actualización: 2024*
*Versión: 1.0*
