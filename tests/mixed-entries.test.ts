// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

describe.each(['esm', 'cjs'])('packed-style %s entry points', (format) => {
  it('shares compound context and notification state', () => {
    const load = format === 'esm'
      ? 'const load = (id) => import(id)'
      : 'const load = createRequire(import.meta.url)'
    expect(() => execFileSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict'
      import { createRequire } from 'node:module'
      import React from 'react'
      import { renderToString } from 'react-dom/server'
      import { createRoot } from 'react-dom/client'
      import { JSDOM } from 'jsdom'
      ${load}
      const root = await load('oryn-ui')
      const overlay = await load('oryn-ui/overlay')
      const dialog = await load('oryn-ui/dialog')
      const feedback = await load('oryn-ui/feedback')
      const toast = await load('oryn-ui/toast')
      const sonner = await load('oryn-ui/sonner')
      assert.equal(root.Dialog, overlay.Dialog, 'root and group Dialog identities')
      assert.equal(overlay.Dialog, dialog.Dialog, 'group and subpath Dialog identities')
      assert.match(renderToString(React.createElement(root.Dialog, {}, React.createElement(dialog.DialogTrigger, {}, 'Open'))), /Open/)
      assert.equal(root.toast, feedback.toast)
      assert.equal(feedback.toast, toast.toast)
      assert.equal(root.sonnerToast, sonner.sonnerToast)
      let last
      const unsubscribe = sonner.sonnerObserver.subscribe((items) => { last = items.at(-1) })
      try {
        root.toast({ title: 'Shared toast' })
        assert.equal(last.title, 'Shared toast')
      } finally {
        unsubscribe()
      }
      const { Modal } = await load('oryn-ui/modal')
      const { overlayStack } = await load('oryn-ui/primitives')
      const dom = new JSDOM('<!doctype html><div id="app"></div>')
      Object.assign(globalThis, {
        window: dom.window,
        document: dom.window.document,
        HTMLElement: dom.window.HTMLElement,
        IS_REACT_ACT_ENVIRONMENT: true,
      })
      const app = createRoot(document.getElementById('app'))
      let closed = 0
      React.act(() => app.render(React.createElement(Modal, { isOpen: true, onClose: () => closed++ })))
      assert.equal(overlayStack.dismissTop(), true)
      assert.equal(closed, 1)
      React.act(() => app.unmount())
      assert.equal(overlayStack.dismissTop(), false)
      dom.window.close()
      process.exit(0)
    `], { encoding: 'utf8', stdio: 'pipe' })).not.toThrow()
  })
})
