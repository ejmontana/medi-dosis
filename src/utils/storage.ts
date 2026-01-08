import localforage from 'localforage';
import type { Medication, DoseCalculation } from '../types';

// Configure localforage instances
export const medicationsDB = localforage.createInstance({
  name: 'MedicationDoseCalculator',
  storeName: 'medications',
  description: 'Stored medications for dose calculations',
});

export const historyDB = localforage.createInstance({
  name: 'MedicationDoseCalculator',
  storeName: 'calculationHistory',
  description: 'Recent calculation history',
});

// Storage keys
const MEDICATIONS_KEY = 'medications_list';
const HISTORY_KEY = 'calculation_history';

// Medications storage operations
export async function saveMedications(medications: Medication[]): Promise<void> {
  try {
    await medicationsDB.setItem(MEDICATIONS_KEY, medications);
  } catch (error) {
    console.error('Error saving medications:', error);
    throw new Error('No se pudieron guardar los medicamentos');
  }
}

export async function loadMedications(): Promise<Medication[]> {
  try {
    const medications = await medicationsDB.getItem<Medication[]>(MEDICATIONS_KEY);
    return medications || [];
  } catch (error) {
    console.error('Error loading medications:', error);
    return [];
  }
}

export async function saveMedication(medication: Medication): Promise<void> {
  try {
    const medications = await loadMedications();
    const existingIndex = medications.findIndex((m) => m.id === medication.id);

    if (existingIndex >= 0) {
      medications[existingIndex] = medication;
    } else {
      medications.push(medication);
    }

    await saveMedications(medications);
  } catch (error) {
    console.error('Error saving medication:', error);
    throw new Error('No se pudo guardar el medicamento');
  }
}

export async function deleteMedication(id: string): Promise<void> {
  try {
    const medications = await loadMedications();
    const filtered = medications.filter((m) => m.id !== id);
    await saveMedications(filtered);
  } catch (error) {
    console.error('Error deleting medication:', error);
    throw new Error('No se pudo eliminar el medicamento');
  }
}

export async function getMedicationById(id: string): Promise<Medication | undefined> {
  try {
    const medications = await loadMedications();
    return medications.find((m) => m.id === id);
  } catch (error) {
    console.error('Error getting medication:', error);
    return undefined;
  }
}

// History storage operations (optional feature)
export async function saveCalculationHistory(
  calculation: DoseCalculation
): Promise<void> {
  try {
    const history = await loadCalculationHistory();
    history.unshift(calculation);

    // Keep only last 20 calculations
    const trimmedHistory = history.slice(0, 20);

    await historyDB.setItem(HISTORY_KEY, trimmedHistory);
  } catch (error) {
    console.error('Error saving calculation history:', error);
  }
}

export async function loadCalculationHistory(): Promise<DoseCalculation[]> {
  try {
    const history = await historyDB.getItem<DoseCalculation[]>(HISTORY_KEY);
    return history || [];
  } catch (error) {
    console.error('Error loading calculation history:', error);
    return [];
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await historyDB.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
    throw new Error('No se pudo limpiar el historial');
  }
}
