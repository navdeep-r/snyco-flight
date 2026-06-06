import { create } from 'zustand';

interface ComparisonStore {
  selectedIds: string[];
  isOpen: boolean;
  
  // Actions
  toggleSelection: (id: string) => void;
  setIsOpen: (isOpen: boolean) => void;
  clearSelection: () => void;
}

export const useComparisonStore = create<ComparisonStore>((set) => ({
  selectedIds: [],
  isOpen: false,

  toggleSelection: (id) =>
    set((state) => {
      const isSelected = state.selectedIds.includes(id);
      let nextSelected: string[];
      
      if (isSelected) {
        nextSelected = state.selectedIds.filter((item) => item !== id);
      } else {
        // Limit to max 3. If a 4th is selected, remove the oldest (first item in array).
        if (state.selectedIds.length >= 3) {
          nextSelected = [...state.selectedIds.slice(1), id];
        } else {
          nextSelected = [...state.selectedIds, id];
        }
      }
      
      return {
        selectedIds: nextSelected,
        // Auto-open comparison drawer if at least 1 flight is selected
        isOpen: nextSelected.length > 0,
      };
    }),

  setIsOpen: (isOpen) => set({ isOpen }),
  
  clearSelection: () => set({ selectedIds: [], isOpen: false }),
}));
