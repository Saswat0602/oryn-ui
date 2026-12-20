import React, { StrictMode, useState } from 'react'
import { fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../src/components/overlay/dialog'
import { Drawer } from '../src/components/layout/drawer'
import { Modal } from '../src/components/layout/modal'
import { overlayStack } from '../src/primitives/overlay-stack'

afterEach(() => {
  document.body.style.removeProperty('overflow')
  document.body.style.removeProperty('padding-right')
})

describe('overlay coordinator', () => {
  it('keeps modal scroll locked through out-of-order removal and detaches the Escape listener', () => {
    const keydown = vi.spyOn(window, 'addEventListener')
    const removeListener = vi.spyOn(window, 'removeEventListener')
    document.body.style.setProperty('overflow', 'scroll', 'important')
    document.body.style.paddingRight = '12px'
    const closeModal = vi.fn()
    const closeFloating = vi.fn()

    const removeFirst = overlayStack.push('first', true, closeModal)
    const removeSecond = overlayStack.push('second', true, closeModal)
    const removeFloating = overlayStack.push('floating', false, closeFloating)
    try {
      removeFirst()
      expect(document.body.style.overflow).toBe('hidden')
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(closeFloating).toHaveBeenCalledOnce()
      expect(closeModal).not.toHaveBeenCalled()

      removeSecond()
      expect(document.body.style.overflow).toBe('scroll')
      expect(document.body.style.getPropertyPriority('overflow')).toBe('important')
      expect(document.body.style.paddingRight).toBe('12px')
      removeFloating()
      const listener = keydown.mock.calls.find(([name]) => name === 'keydown')?.[1]
      expect(listener).toBeDefined()
      expect(removeListener).toHaveBeenCalledWith('keydown', listener)
      fireEvent.keyDown(window, { key: 'Escape' })
      expect(closeFloating).toHaveBeenCalledOnce()
    } finally {
      removeFirst()
      removeSecond()
      removeFloating()
      keydown.mockRestore()
      removeListener.mockRestore()
    }
  })

  it('dismisses nested Strict Mode layers in order and returns focus to the child trigger', () => {
    const closes: string[] = []
    function NestedOverlays() {
      const [modal, setModal] = useState(true)
      const [drawer, setDrawer] = useState(true)
      return (
        <Modal title="Parent modal" isOpen={modal} onClose={() => { closes.push('modal'); setModal(false) }}>
          <Drawer title="Child drawer" isOpen={drawer} onClose={() => { closes.push('drawer'); setDrawer(false) }}>
            <Dialog onOpenChange={(open) => { if (!open) closes.push('dialog') }}>
              <DialogTrigger>Open nested dialog</DialogTrigger>
              <DialogContent><DialogTitle>Nested dialog</DialogTitle><button>Child action</button></DialogContent>
            </Dialog>
          </Drawer>
        </Modal>
      )
    }
    const { getByRole, unmount } = render(<StrictMode><NestedOverlays /></StrictMode>)
    const trigger = getByRole('button', { name: 'Open nested dialog' })
    trigger.focus()
    fireEvent.click(trigger)
    expect(getByRole('dialog', { name: 'Nested dialog' })).toBeDefined()
    expect(document.activeElement).toBe(getByRole('button', { name: 'Child action' }))

    const backdrops = [...document.body.querySelectorAll<HTMLElement>('[data-state="open"][aria-hidden="true"]')]
    expect(backdrops.length).toBeGreaterThan(1)
    fireEvent.click(backdrops[0])
    expect(closes).toEqual([])

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(closes).toEqual(['dialog'])
    expect(document.activeElement).toBe(trigger)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(closes).toEqual(['dialog', 'drawer'])
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(closes).toEqual(['dialog', 'drawer', 'modal'])
    expect(document.body.style.overflow).toBe('')
    unmount()
    expect(overlayStack.dismissTop()).toBe(false)
  })
})
