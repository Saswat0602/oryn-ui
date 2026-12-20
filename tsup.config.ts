import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig, type Options, type Plugin } from 'tsup'

const clientDirective = '"use client";\n'

const cjsClientDirective: Plugin = {
  name: 'cjs-client-directive',
  async buildEnd({ writtenFiles }) {
    if (this.format !== 'cjs') return
    // The CJS splitting transform inserts statements ahead of esbuild's banner.
    await Promise.all(writtenFiles.filter(({ name }) => name.endsWith('.cjs')).map(async ({ name }) => {
      const mapPath = `${name}.map`
      const [code, mapText] = await Promise.all([readFile(name, 'utf8'), readFile(mapPath, 'utf8')])
      const map = JSON.parse(mapText)
      map.mappings = `;${map.mappings}`
      await Promise.all([
        writeFile(name, clientDirective + code),
        writeFile(mapPath, JSON.stringify(map)),
      ])
    }))
  },
}

// Shared base options for all bundles
const sharedOptions: Options = {
  format: ['esm', 'cjs'] as const,
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: false, // MUST stay false — clean:true breaks Next.js Turbopack file-handle watches
  external: ['react', 'react-dom', 'clsx', 'tailwind-merge', 'lucide-react'],
  esbuildOptions(options, { format }) {
    if (format === "esm") options.banner = { js: clientDirective.trimEnd() }
    options.jsx = 'automatic'
    options.keepNames = true    // Needed for React DevTools component names
    options.treeShaking = true
    // DO NOT set: minifyIdentifiers, drop, mangleProps, ignoreAnnotations
    // Libraries ship readable code; consumers do their own minification
  },
  minify: false,   // Consumers minify; we ship readable code + sourcemaps
  target: 'es2020' as const,
  platform: 'browser' as const,
  outDir: 'dist',
  outExtension({ format }) {
    return {
      js: format === 'cjs' ? '.cjs' : '.mjs',
      dts: format === 'cjs' ? '.d.cts' : '.d.ts',
    }
  },
  plugins: [cjsClientDirective],
}

export default defineConfig({
  ...sharedOptions,
  entry: {
    'index': 'src/index.ts',
    'core': 'src/core.ts',
    'forms': 'src/modules/forms.ts',
    'overlay': 'src/modules/overlay.ts',
    'layout': 'src/modules/layout.ts',
    'data': 'src/modules/data.ts',
    'feedback': 'src/modules/feedback.ts',
    'navigation': 'src/modules/navigation.ts',
    'media': 'src/modules/media.ts',
    'button': 'src/individual/button.ts',
    'input': 'src/individual/input.ts',
    'label': 'src/individual/label.ts',
    'textarea': 'src/individual/textarea.ts',
    'select': 'src/individual/select.ts',
    'checkbox': 'src/individual/checkbox.ts',
    'radio': 'src/individual/radio.ts',
    'switch': 'src/individual/switch.ts',
    'slider': 'src/individual/slider.ts',
    'rating': 'src/individual/rating.ts',
    'progress': 'src/individual/progress.ts',
    'button-group': 'src/individual/button-group.ts',
    'input-group': 'src/individual/input-group.ts',
    'card': 'src/individual/card.ts',
    'form': 'src/individual/form.ts',
    'accordion': 'src/individual/accordion.ts',
    'tabs': 'src/individual/tabs.ts',
    'breadcrumbs': 'src/individual/breadcrumbs.ts',
    'input-otp': 'src/individual/input-otp.ts',
    'radio-group': 'src/individual/radio-group.ts',
    'calendar': 'src/individual/calendar.ts',
    'datetime-picker': 'src/individual/datetime-picker.ts',
    'password-input': 'src/individual/password-input.ts',
    'number-input': 'src/individual/number-input.ts',
    'multi-select': 'src/individual/multi-select.ts',
    'date-range-picker': 'src/individual/date-range-picker.ts',
    'time-picker': 'src/individual/time-picker.ts',
    'color-picker': 'src/individual/color-picker.ts',
    'file-upload': 'src/individual/file-upload.ts',
    'prompt-input': 'src/individual/prompt-input.ts',
    'context-menu': 'src/individual/context-menu.ts',
    'dropdown-menu': 'src/individual/dropdown-menu.ts',
    'hover-card': 'src/individual/hover-card.ts',
    'tooltip': 'src/individual/tooltip.ts',
    'popover': 'src/individual/popover.ts',
    'alert-dialog': 'src/individual/alert-dialog.ts',
    'dialog': 'src/individual/dialog.ts',
    'modal': 'src/individual/modal.ts',
    'drawer': 'src/individual/drawer.ts',
    'sheet': 'src/individual/sheet.ts',
    'layout-shell': 'src/individual/layout-shell.ts',
    'sidebar': 'src/individual/sidebar.ts',
    'navbar': 'src/individual/navbar.ts',
    'resizable': 'src/individual/resizable.ts',
    'scroll-area': 'src/individual/scroll-area.ts',
    'separator': 'src/individual/separator.ts',
    'collapsible': 'src/individual/collapsible.ts',
    'toggle': 'src/individual/toggle.ts',
    'table': 'src/individual/table.ts',
    'data-table': 'src/individual/data-table.ts',
    'chart': 'src/individual/chart.ts',
    'pagination': 'src/individual/pagination.ts',
    'command': 'src/individual/command.ts',
    'combobox': 'src/individual/combobox.ts',
    'navigation-menu': 'src/individual/navigation-menu.ts',
    'menubar': 'src/individual/menubar.ts',
    'stepper': 'src/individual/stepper.ts',
    'stat-card': 'src/individual/stat-card.ts',
    'timeline': 'src/individual/timeline.ts',
    'tree-view': 'src/individual/tree-view.ts',
    'avatar': 'src/individual/avatar.ts',
    'badge': 'src/individual/badge.ts',
    'aspect-ratio': 'src/individual/aspect-ratio.ts',
    'typography': 'src/individual/typography.ts',
    'carousel': 'src/individual/carousel.ts',
    'skeleton': 'src/individual/skeleton.ts',
    'alert': 'src/individual/alert.ts',
    'toast': 'src/individual/toast.ts',
    'sonner': 'src/individual/sonner.ts',
    'spinner': 'src/individual/spinner.ts',
    'empty-state': 'src/individual/empty-state.ts',
    'banner': 'src/individual/banner.ts',
    'message-bubble': 'src/individual/message-bubble.ts',
    'reasoning-disclosure': 'src/individual/reasoning-disclosure.ts',
    'tool-call-card': 'src/individual/tool-call-card.ts',
    'kbd': 'src/individual/kbd.ts',
    'primitives': 'src/primitives/index.ts',
    'hooks': 'src/hooks/index.ts',
    'theme': 'src/theme/index.ts',
  },
})
