import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CalendarView = 'month' | 'agenda'

interface UiState {
  mobileMenuOpen: boolean
  calendarView: CalendarView
  galleryOpenId: string | null
  openMobileMenu: () => void
  closeMobileMenu: () => void
  toggleMobileMenu: () => void
  setCalendarView: (view: CalendarView) => void
  openGallery: (id: string) => void
  closeGallery: () => void
}

/**
 * Estado de interfaz transversal. Se persiste la vista del calendario
 * para que el usuario la recupere al volver al sitio.
 */
export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      mobileMenuOpen: false,
      calendarView: 'month',
      galleryOpenId: null,
      openMobileMenu: () => set({ mobileMenuOpen: true }),
      closeMobileMenu: () => set({ mobileMenuOpen: false }),
      toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
      setCalendarView: (calendarView) => set({ calendarView }),
      openGallery: (galleryOpenId) => set({ galleryOpenId }),
      closeGallery: () => set({ galleryOpenId: null }),
    }),
    {
      name: 'sjb-ui',
      partialize: (state) => ({ calendarView: state.calendarView }) as UiState,
    },
  ),
)
