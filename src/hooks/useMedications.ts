import { useEffect } from 'react';
import { useMedicationsStore } from '../store/medicationsStore';
import type { Medication } from '../types';

/**
 * Custom hook for medications management
 */
export function useMedications() {
  const {
    medications,
    isLoading,
    error,
    loadMedications,
    addMedication,
    updateMedication,
    deleteMedication,
    getMedicationById,
    clearError,
  } = useMedicationsStore();

  // Load medications on mount
  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  const handleAdd = async (medication: Medication) => {
    try {
      await addMedication(medication);
      return true;
    } catch (error) {
      console.error('Error adding medication:', error);
      return false;
    }
  };

  const handleUpdate = async (id: string, updates: Partial<Medication>) => {
    try {
      await updateMedication(id, updates);
      return true;
    } catch (error) {
      console.error('Error updating medication:', error);
      return false;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMedication(id);
      return true;
    } catch (error) {
      console.error('Error deleting medication:', error);
      return false;
    }
  };

  return {
    // State
    medications,
    isLoading,
    error,
    hasMedications: medications.length > 0,

    // Actions
    handleAdd,
    handleUpdate,
    handleDelete,
    getMedicationById,
    clearError,
    refresh: loadMedications,
  };
}
