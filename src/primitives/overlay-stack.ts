"use client"

import * as React from 'react'
import { getFocusableElements } from '../hooks/use-focus-trap'

interface OverlayEntry {
  id: string
  isModal: boolean
  onDismiss?: () => void
  ancestors: readonly string[]
}

class OverlayManager {
  private stack: OverlayEntry[] = []
  private restoreScroll?: () => void

  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
    if (this.dismissTop()) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  public push(id: string, isModal: boolean, onDismiss?: () => void, ancestors: readonly string[] = []) {
    const entry = { id, isModal, onDismiss, ancestors }
    const firstChild = this.stack.findIndex((layer) => layer.ancestors.includes(id))
    if (firstChild === -1) this.stack.push(entry)
    else this.stack.splice(firstChild, 0, entry)

    if (this.stack.length === 1 && typeof window !== 'undefined') {
      window.addEventListener('keydown', this.handleKeyDown)
    }
    if (isModal && !this.restoreScroll && typeof document !== 'undefined') {
      const { body, documentElement } = document
      const { overflow, paddingRight } = body.style
      const overflowPriority = body.style.getPropertyPriority('overflow')
      const paddingPriority = body.style.getPropertyPriority('padding-right')
      const scrollbarWidth = Math.max(0, window.innerWidth - documentElement.clientWidth)
      const existingPadding = parseFloat(window.getComputedStyle(body).paddingRight) || 0
      body.style.setProperty('overflow', 'hidden')
      if (scrollbarWidth) body.style.setProperty('padding-right', `${existingPadding + scrollbarWidth}px`)
      this.restoreScroll = () => {
        body.style.setProperty('overflow', overflow, overflowPriority)
        body.style.setProperty('padding-right', paddingRight, paddingPriority)
      }
    }
    return () => this.removeEntry(entry)
  }

  private removeEntry(entry: OverlayEntry) {
    const index = this.stack.indexOf(entry)
    if (index === -1) return
    this.stack.splice(index, 1)
    if (!this.stack.length && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown)
    }
    if (!this.stack.some((layer) => layer.isModal)) {
      this.restoreScroll?.()
      this.restoreScroll = undefined
    }
  }

  public remove(id: string) {
    const entry = this.stack.find((layer) => layer.id === id)
    if (entry) this.removeEntry(entry)
  }

  public isTop(id: string): boolean {
    return this.stack[this.stack.length - 1]?.id === id
  }

  public dismissTop(): boolean {
    const top = this.stack[this.stack.length - 1]
    if (!top?.onDismiss) return false
    top.onDismiss()
    return true
  }
}

export const overlayStack = new OverlayManager()

interface OverlayScope {
  ancestors: readonly string[]
  zIndex: number
}

export const OverlayScopeContext = React.createContext<OverlayScope | null>(null)

export function useOverlayLayer(
  id: string,
  open: boolean,
  onDismiss: () => void,
  closeOnEscape: boolean,
  baseZIndex: number,
  triggerRef?: React.RefObject<HTMLElement | null>,
) {
  const parent = React.useContext(OverlayScopeContext)
  const scope = React.useMemo(() => ({
    ancestors: [...(parent?.ancestors ?? []), id],
    zIndex: Math.max(baseZIndex, parent ? parent.zIndex + 2 : baseZIndex),
  }), [parent, id, baseZIndex])
  const [content, setContent] = React.useState<HTMLDivElement | null>(null)
  const dismissRef = React.useRef({ onDismiss, closeOnEscape })

  React.useEffect(() => {
    dismissRef.current = { onDismiss, closeOnEscape }
  }, [onDismiss, closeOnEscape])

  React.useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement
    const remove = overlayStack.push(id, true, () => {
      if (dismissRef.current.closeOnEscape) dismissRef.current.onDismiss()
    }, parent?.ancestors)
    return () => {
      const wasTop = overlayStack.isTop(id)
      remove()
      const target = triggerRef?.current ?? previousFocus
      if (wasTop && target instanceof HTMLElement && target.isConnected) target.focus()
    }
  }, [id, open, parent?.ancestors, triggerRef])

  React.useEffect(() => {
    if (!open || !content) return
    const focusables = () => getFocusableElements(content)
    if (overlayStack.isTop(id) && !content.contains(document.activeElement)) {
      (focusables()[0] ?? content).focus()
    }
    function trapTab(event: KeyboardEvent) {
      if (event.key !== 'Tab' || !overlayStack.isTop(id)) return
      const elements = focusables()
      const first = elements[0] ?? content
      const last = elements[elements.length - 1] ?? content
      if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
        event.preventDefault()
        const target = event.shiftKey ? last : first
        target.focus()
      }
    }
    content.addEventListener('keydown', trapTab)
    return () => content.removeEventListener('keydown', trapTab)
  }, [content, id, open])

  return { scope, setContent }
}
