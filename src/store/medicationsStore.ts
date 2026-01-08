import { create } from 'zustand';
import type { Medication } from '../types';
import {
  loadMedications,
  saveMedication,
  deleteMedication as deleteFromStorage,
  getMedicationById,
} from '../utils/storage';

interface MedicationsState {
  // State
  medications: Medication[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadMedications: () => Promise<void>;
  addMedication: (med: Medication) => Promise<void>;
  updateMedication: (id: string, med: Partial<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  getMedicationById: (id: string) => Medication | undefined;
  clearError: () => void;
}

export const useMedicationsStore = create<MedicationsState>((set, get) => ({
  // Initial state
  medications: [],
  isLoading: false,
  error: null,

  // Load all medications from storage
  loadMedications: async () => {
    set({ isLoading: true, error: null });
    try {
      const medications = await loadMedications();
      set({ medications, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al cargar medicamentos',
        isLoading: false,
      });
    }
  },

  // Add new medication
  addMedication: async (med) => {
    set({ isLoading: true, error: null });
    try {
      await saveMedication(med);
      const medications = await loadMedications();
      set({ medications, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al guardar medicamento',
        isLoading: false,
      });
      throw error;
    }
  },

  // Update existing medication
  updateMedication: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      const existing = await getMedicationById(id);
      if (!existing) {
        throw new Error('Medicamento no encontrado');
      }

      const updated: Medication = {
        ...existing,
        ...updates,
        updatedAt: new Date(),
      };

      await saveMedication(updated);
      const medications = await loadMedications();
      set({ medications, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al actualizar medicamento',
        isLoading: false,
      });
      throw error;
    }
  },

  // Delete medication
  deleteMedication: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await deleteFromStorage(id);
      const medications = await loadMedications();
      set({ medications, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Error al eliminar medicamento',
        isLoading: false,
      });
      throw error;
    }
  },

  // Get medication by ID from current state
  getMedicationById: (id) => {
    return get().medications.find((m) => m.id === id);
  },

  // Clear error message
  clearError: () => {
    set({ error: null });
  },
}));
