import { createContext, useContext } from 'react'

export type SectionNavigator = (sectionId: string) => void

export interface CommandDeckContextValue {
  isOpen: boolean
  isMac: boolean
  shortcutLabel: string
  openDeck: (triggerEl?: HTMLElement | null) => void
  closeDeck: (restoreFocus?: boolean) => void
  toggleDeck: (triggerEl?: HTMLElement | null) => void
  registerSectionNavigator: (fn: SectionNavigator | null) => () => void
  navigateToSection: (sectionId: string) => boolean
}

export const CommandDeckContext = createContext<CommandDeckContextValue | null>(null)

export function useCommandDeck(): CommandDeckContextValue {
  const ctx = useContext(CommandDeckContext)
  if (!ctx) {
    throw new Error('useCommandDeck must be used within a CommandDeckProvider')
  }
  return ctx
}
