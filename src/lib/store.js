import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const systemPrefersDark = () =>
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-color-scheme: dark)').matches

const initialTheme = systemPrefersDark() ? 'serenity-dark' : 'serenity-light'

export const useUiStore = create(
  persist(
    (set, get) => ({
      theme: initialTheme,
      themeFollowsSystem: true,
      sidebarCollapsed: false,
      tourDismissed: false,
      hasClusters: false,
      connectModalOpen: false,
      cmdkOpen: false,

      // Dev-only Overview scenario switcher: 'empty' | 'normal' | 'heavy'
      fleetScenario: 'normal',
      setFleetScenario: (s) => set({ fleetScenario: s }),

      setTheme: (theme) => set({ theme, themeFollowsSystem: false }),
      toggleTheme: () =>
        set({
          theme: get().theme === 'serenity-dark' ? 'serenity-light' : 'serenity-dark',
          themeFollowsSystem: false,
        }),

      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),

      dismissTour: () => set({ tourDismissed: true }),
      resetTour: () => set({ tourDismissed: false }),

      setHasClusters: (hasClusters) => set({ hasClusters }),
      openConnectModal: () => set({ connectModalOpen: true }),
      closeConnectModal: () => set({ connectModalOpen: false }),

      setCmdkOpen: (open) => set({ cmdkOpen: open }),
      toggleCmdk: () => set({ cmdkOpen: !get().cmdkOpen }),
    }),
    {
      name: 'serenity-ui',
      partialize: (state) => ({
        theme: state.theme,
        themeFollowsSystem: state.themeFollowsSystem,
        sidebarCollapsed: state.sidebarCollapsed,
        tourDismissed: state.tourDismissed,
        hasClusters: state.hasClusters,
        fleetScenario: state.fleetScenario,
      }),
    },
  ),
)

// Apply theme to <html data-theme> whenever it changes.
if (typeof window !== 'undefined') {
  const apply = (t) => {
    document.documentElement.setAttribute('data-theme', t)
  }
  apply(useUiStore.getState().theme)
  useUiStore.subscribe((s, prev) => {
    if (s.theme !== prev?.theme) apply(s.theme)
  })

  // Follow system preference until the user manually overrides.
  const mql = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = (e) => {
    if (useUiStore.getState().themeFollowsSystem) {
      useUiStore.setState({ theme: e.matches ? 'serenity-dark' : 'serenity-light' })
    }
  }
  mql.addEventListener?.('change', onChange)
}
