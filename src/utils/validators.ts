import { z } from 'zod';
import { CONFIG, LABELS } from './constants';

// Patient data validation schema
export const patientDataSchema = z.object({
  weight: z
    .number({
      required_error: LABELS.REQUIRED_FIELD,
      invalid_type_error: LABELS.INVALID_NUMBER,
    })
    .positive(LABELS.INVALID_WEIGHT)
    .min(CONFIG.WEIGHT_RANGE.min, `Peso mínimo: ${CONFIG.WEIGHT_RANGE.min}kg`)
    .max(CONFIG.WEIGHT_RANGE.max, `Peso máximo: ${CONFIG.WEIGHT_RANGE.max}kg`),
  weightUnit: z.enum(['kg', 'lb']),
  age: z
    .number({
      invalid_type_error: LABELS.INVALID_NUMBER,
    })
    .nonnegative(LABELS.INVALID_AGE)
    .max(CONFIG.AGE_RANGE.max, `Edad máxima: ${CONFIG.AGE_RANGE.max} años`)
    .optional(),
  ageUnit: z.enum(['years', 'months', 'days']).optional(),
});

// Medication presentation validation schema
export const medicationPresentationSchema = z.object({
  type: z.enum(['tablet', 'capsule', 'syrup', 'suspension', 'drops', 'injection', 'powder']),
  concentration: z
    .number({
      required_error: LABELS.REQUIRED_FIELD,
      invalid_type_error: LABELS.INVALID_NUMBER,
    })
    .positive(LABELS.INVALID_CONCENTRATION),
  concentrationUnit: z.string().min(1, LABELS.REQUIRED_FIELD),
  volume: z.number().positive().optional(),
});

// Dose formula validation schema
export const doseFormulaSchema = z.object({
  type: z.enum(['mg_per_kg', 'mg_per_kg_per_day', 'mg_per_m2', 'fixed_dose', 'custom']),
  value: z
    .number({
      required_error: LABELS.REQUIRED_FIELD,
      invalid_type_error: LABELS.INVALID_NUMBER,
    })
    .positive(LABELS.INVALID_DOSE),
  frequency: z
    .number({
      invalid_type_error: LABELS.INVALID_NUMBER,
    })
    .int('La frecuencia debe ser un número entero')
    .positive(LABELS.INVALID_FREQUENCY)
    .max(24, 'La frecuencia no puede ser mayor a 24 veces al día')
    .optional(),
  minDose: z.number().positive().optional(),
  maxDose: z.number().positive().optional(),
  maxSingleDose: z.number().positive().optional(),
  maxDailyDose: z.number().positive().optional(),
});

// Full medication validation schema
export const medicationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, LABELS.REQUIRED_FIELD).max(100, 'Nombre muy largo'),
  activeIngredient: z.string().min(1, LABELS.REQUIRED_FIELD).max(100, 'Nombre muy largo'),
  presentation: medicationPresentationSchema,
  doseFormula: doseFormulaSchema,
  notes: z.string().max(500, 'Notas muy largas').optional(),
  warnings: z.array(z.string()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Type exports for use in components
export type PatientDataInput = z.infer<typeof patientDataSchema>;
export type MedicationInput = z.infer<typeof medicationSchema>;
export type MedicationPresentationInput = z.infer<typeof medicationPresentationSchema>;
export type DoseFormulaInput = z.infer<typeof doseFormulaSchema>;
