import { create } from 'zustand'

const useTripStore = create((set, get) => ({
  // Form state
  tripRequest: null,
  // Result state
  tripResult: null,
  // UI state
  isLoading: false,
  error: null,
  loadingStep: '',

  // Actions
  setTripRequest: (request) => set({ tripRequest: request }),
  setTripResult: (result) => set({ tripResult: result }),
  setLoading: (isLoading, step = '') => set({ isLoading, loadingStep: step }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  resetTrip: () => set({
    tripRequest: null,
    tripResult: null,
    isLoading: false,
    error: null,
    loadingStep: '',
  }),
}))

export default useTripStore
