import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CommandDeckContext,
  type CommandDeckContextValue,
  type SectionNavigator,
} from './useCommandDeck'

function detectMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string }
  }
  const platform =
    nav.userAgentData?.platform || navigator.platform || navigator.userAgent || ''
  return /mac|iphone|ipad|ipod/i.test(platform)
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]'
    )
  )
}

export const CommandDeckProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const isOpenRef = useRef(false)
  const [isMac] = useState<boolean>(detectMacPlatform)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const sectionNavigatorRef = useRef<SectionNavigator | null>(null)

  const restoreFocusIfPossible = useCallback(() => {
    const target = returnFocusRef.current
    returnFocusRef.current = null
    if (!target || !target.isConnected) return
    if (target === document.body || target === document.documentElement) return

    window.requestAnimationFrame(() => {
      if (target.isConnected) {
        target.focus({ preventScroll: true })
      }
    })
  }, [])

  const openDeck = useCallback((triggerEl?: HTMLElement | null) => {
    const active =
      triggerEl ??
      (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    if (active && !active.closest('[data-command-deck-dialog="true"]')) {
      returnFocusRef.current = active
    }
    isOpenRef.current = true
    setIsOpen(true)
  }, [])

  const closeDeck = useCallback(
    (restoreFocus = true) => {
      isOpenRef.current = false
      setIsOpen(false)
      if (restoreFocus) {
        restoreFocusIfPossible()
      } else {
        returnFocusRef.current = null
      }
    },
    [restoreFocusIfPossible]
  )

  const toggleDeck = useCallback(
    (triggerEl?: HTMLElement | null) => {
      if (isOpenRef.current) {
        closeDeck(true)
      } else {
        openDeck(triggerEl)
      }
    },
    [closeDeck, openDeck]
  )

  const registerSectionNavigator = useCallback((fn: SectionNavigator | null) => {
    sectionNavigatorRef.current = fn
    return () => {
      if (sectionNavigatorRef.current === fn) {
        sectionNavigatorRef.current = null
      }
    }
  }, [])

  const navigateToSection = useCallback((sectionId: string): boolean => {
    if (!sectionNavigatorRef.current) return false
    sectionNavigatorRef.current(sectionId)
    return true
  }, [])

  // Global Ctrl+K (Windows/Linux) & Cmd+K (macOS) shortcut — never intercepts editable fields
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat) return
      if (e.key.toLowerCase() !== 'k') return
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return

      const target = e.target as HTMLElement | null
      const insideCommandDeck = Boolean(
        target?.closest('[data-command-deck-dialog="true"]')
      )

      if (!insideCommandDeck && isEditableTarget(target)) {
        return
      }

      e.preventDefault()
      toggleDeck()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleDeck])

  const shortcutLabel = isMac ? '⌘K' : 'Ctrl+K'

  const value = useMemo<CommandDeckContextValue>(
    () => ({
      isOpen,
      isMac,
      shortcutLabel,
      openDeck,
      closeDeck,
      toggleDeck,
      registerSectionNavigator,
      navigateToSection,
    }),
    [
      isOpen,
      isMac,
      shortcutLabel,
      openDeck,
      closeDeck,
      toggleDeck,
      registerSectionNavigator,
      navigateToSection,
    ]
  )

  return (
    <CommandDeckContext.Provider value={value}>{children}</CommandDeckContext.Provider>
  )
}
