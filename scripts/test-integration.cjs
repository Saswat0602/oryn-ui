#!/usr/bin/env node
/**
 * Automated Integration Test Suite for oryn-ui
 * 
 * Verifies that the packed library tarball integrates cleanly into:
 * 1. CSS Isolation (zero Preflight reset pollution)
 * 2. Package exports & types (publint)
 * 3. Node CommonJS require()
 * 4. Node ESM SSR renderToString()
 * 5. Fresh Next.js App Router (React 19 + Tailwind v4 / v3)
 * 6. Fresh Vite + React (TypeScript)
 */

const fs = require('fs');
const path = require('path');
const { execFileSync, execSync } = require('node:child_process');
const assert = require('node:assert/strict');
const os = require('node:os');

const ROOT_DIR = path.resolve(__dirname, '..');
const TEST_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'oryn-integration-'));

console.log('🚀 Running ORYN UI Automated Integration Test Suite...\n');

let failedTests = 0;

function runStep(name, fn) {
  process.stdout.write(`  ▶ ${name}... `);
  const start = Date.now();
  try {
    fn();
    const elapsed = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`✅ PASS (${elapsed}s)`);
  } catch (err) {
    const elapsed = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`❌ FAIL (${elapsed}s)`);
    console.error(`     Error: ${err.message}`);
    if (err.stdout) console.error(`     stdout: ${err.stdout.toString().slice(-400)}`);
    if (err.stderr) console.error(`     stderr: ${err.stderr.toString().slice(-400)}`);
    failedTests++;
  }
}

try {
  runIntegration();
} finally {
  if (process.env.ORYN_KEEP_INTEGRATION_DIR) console.log(`Integration directory: ${TEST_DIR}`);
  else fs.rmSync(TEST_DIR, { recursive: true, force: true });
}

function runIntegration() {
  // 1. Pack tarball
  let tarballPath = process.argv[2] && path.resolve(process.argv[2]);
  runStep('Prepare packed tarball', () => {
    if (!tarballPath) {
      const [pack] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', TEST_DIR], {
        cwd: ROOT_DIR,
        encoding: 'utf8',
      }));
      tarballPath = path.join(TEST_DIR, pack.filename);
    }
    console.log(`
       Tarball: ${fs.statSync(tarballPath).size} compressed bytes`);
  });

  const unpackDir = path.join(TEST_DIR, 'package');
  runStep('Exercise source-copy CLI outside the repository', () => {
    execFileSync('tar', ['-xzf', tarballPath, '-C', TEST_DIR]);
    const cli = path.join(unpackDir, 'scripts/copy-component.cjs');
    const { componentManifest } = require(path.join(unpackDir, 'dist/cli-manifest.cjs'));
    const target = path.join(TEST_DIR, 'components');
    const runCli = (...args) => execFileSync(process.execPath, [cli, ...args], {
      cwd: TEST_DIR,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    assert.match(runCli('list'), new RegExp(`\\(${componentManifest.length} Total\\)`));
    runCli('add', '--all', '--dry-run', '--path', target);
    assert.equal(fs.existsSync(target), false);
    runCli('add', 'button', '--path', target);
    runCli('add', 'dialog', '--path', target);
    for (const rel of ['button.tsx', 'dialog.tsx', 'primitives/presence.tsx', 'hooks/use-focus-trap.ts', 'lib/utils.ts']) {
      assert.ok(fs.existsSync(path.join(target, rel)), rel);
    }
    const button = path.join(target, 'button.tsx');
    const original = fs.readFileSync(button, 'utf8');
    fs.writeFileSync(button, '// customized');
    runCli('add', 'button', '--path', target);
    assert.equal(fs.readFileSync(button, 'utf8'), '// customized');
    runCli('add', 'button', '--path', target, '--overwrite');
    assert.equal(fs.readFileSync(button, 'utf8'), original);
    fs.renameSync(path.join(unpackDir, 'src/components/core/button.tsx'), path.join(TEST_DIR, 'missing-button.tsx'));
    assert.throws(() => runCli('add', 'button', '--dry-run', '--path', target), (error) =>
      error.status !== 0 && /ENOENT|Source file missing/.test(error.stderr));
  });

  // 2. CSS Isolation Verification
  runStep('Verify CSS Isolation & Zero Preflight Reset Pollution', () => {
    const stylesCss = fs.readFileSync(path.join(unpackDir, 'dist/styles.css'), 'utf8');
    const tokensCss = fs.readFileSync(path.join(unpackDir, 'dist/tokens.css'), 'utf8');

    // The default stylesheet excludes Preflight resets.
    if (stylesCss.includes('button,input:where([type=button])') || stylesCss.includes('button, input:where([type=button])')) {
      throw new Error('Preflight button reset detected in dist/styles.css');
    }
    if (stylesCss.includes('h1,h2,h3,h4,h5,h6{font-size:inherit')) {
      throw new Error('Preflight heading reset detected in dist/styles.css');
    }

    // Must contain design tokens and utility classes
    if (!stylesCss.includes('--background:') || !stylesCss.includes('--primary:')) {
      throw new Error('CSS variables missing from dist/styles.css');
    }
    if (!stylesCss.includes('.bg-primary')) {
      throw new Error('Utility classes missing from dist/styles.css');
    }
    if (!tokensCss.includes('--primary:')) {
      throw new Error('Design tokens missing from dist/tokens.css');
    }
  });

  // 3. Publint Packaging Check
  runStep('Verify Package Exports & Types (publint)', () => {
    execFileSync('npx', ['--no-install', 'publint', tarballPath], { cwd: ROOT_DIR });
  });

  // 4. Install tarball into a scratch Node app for runtime checks
  const scratchAppDir = path.join(TEST_DIR, 'scratch-runtime-app');
  runStep('Install packed tarball into scratch runtime app', () => {
    fs.rmSync(scratchAppDir, { recursive: true, force: true });
    fs.mkdirSync(scratchAppDir, { recursive: true });

    fs.writeFileSync(path.join(scratchAppDir, 'package.json'), JSON.stringify({
      name: 'scratch-runtime-app',
      private: true,
      type: 'module',
      dependencies: {
        react: '19.3.1',
        'react-dom': '19.3.1',
        '@types/react': '19.3.0',
        '@types/react-dom': '19.3.0',
        'oryn-ui': `file:${tarballPath}`
      }
    }, null, 2));

    execSync('npm install --no-audit --silent', { cwd: scratchAppDir, stdio: 'pipe' });
  });

  runStep('Verify packed TypeScript declarations with Bundler and NodeNext resolution', () => {
    fs.writeFileSync(path.join(scratchAppDir, 'imports.ts'), `
      import { Button } from 'oryn-ui';
      import { Button as SubpathButton } from 'oryn-ui/button';
      import { Dialog, DialogTrigger } from 'oryn-ui/dialog';
      export const components = [Button, SubpathButton, Dialog, DialogTrigger];
    `);
    fs.writeFileSync(path.join(scratchAppDir, 'imports.cts'), `
      import root = require('oryn-ui');
      import button = require('oryn-ui/button');
      import dialog = require('oryn-ui/dialog');
      export const components = [root.Button, button.Button, dialog.Dialog];
    `);
    for (const [module, resolution, ...fixtures] of [
      ['ESNext', 'Bundler', 'imports.ts'],
      ['NodeNext', 'NodeNext', 'imports.ts', 'imports.cts'],
    ]) {
      execFileSync(process.execPath, [
        require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--target', 'ES2020',
        '--module', module, '--moduleResolution', resolution, ...fixtures,
      ], { cwd: scratchAppDir, encoding: 'utf8' });
    }
  });

  runStep('Compile configurable workflow snippets against packed and copied source', () => {
    const source = fs.readFileSync(path.join(ROOT_DIR, 'docs/src/lib/examples/operations-data.ts'), 'utf8');
    const generator = path.join(TEST_DIR, 'operations-data.cjs');
    fs.writeFileSync(generator, require('esbuild').transformSync(source, { loader: 'ts', format: 'cjs' }).code);
    const { operationsTableCode } = require(generator);
    const options = { searchable: false, selectable: true };
    fs.writeFileSync(path.join(scratchAppDir, 'recipe-package.tsx'), operationsTableCode(options));
    fs.writeFileSync(path.join(scratchAppDir, 'recipe-copy.tsx'), operationsTableCode(options, true));
    execFileSync(process.execPath, [path.join(scratchAppDir, 'node_modules/oryn-ui/scripts/copy-component.cjs'), 'add', 'data-table'], {
      cwd: scratchAppDir,
      stdio: 'pipe',
    });
    execFileSync(process.execPath, [
      require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--target', 'ES2020',
      '--module', 'ESNext', '--moduleResolution', 'Bundler', '--jsx', 'react-jsx',
      'recipe-package.tsx', 'recipe-copy.tsx',
    ], { cwd: scratchAppDir, stdio: 'pipe' });
  });

  // 5. CommonJS require() Resolution
  runStep('Verify Node.js CommonJS require() across root & subpaths', () => {
    const cjsTestScript = `
      const { Button } = require('oryn-ui');
      const { Input } = require('oryn-ui/input');
      const { Dialog } = require('oryn-ui/dialog');
      if (!Button) throw new Error('Button failed to load in CJS');
      if (!Input) throw new Error('Input failed to load in CJS');
      if (!Dialog) throw new Error('Dialog failed to load in CJS');
    `;
    execSync(`node --no-experimental-require-module -e "${cjsTestScript}"`, {
      cwd: scratchAppDir,
      encoding: 'utf8'
    });
  });

  // 6. Node.js ESM SSR renderToString()
  runStep('Verify Node.js ESM SSR renderToString()', () => {
    fs.writeFileSync(path.join(scratchAppDir, 'ssr-verify.mjs'), `
      import React from 'react';
      import { renderToString } from 'react-dom/server';
      import { Button, Input, Dialog, Select, Tooltip } from 'oryn-ui';

      const html = renderToString(
        React.createElement('div', null,
          React.createElement(Button, { variant: 'default' }, 'SSR Button'),
          React.createElement(Input, { placeholder: 'SSR Input' }),
          React.createElement(Dialog, null, 'SSR Dialog'),
          React.createElement(Select, null, 'SSR Select'),
          React.createElement(Tooltip, null, 'SSR Tooltip')
        )
      );
      if (!html || html.length < 100) throw new Error('SSR produced invalid HTML');
      console.log('SSR HTML verified (bytes): ' + html.length);
    `);
    execSync('node ssr-verify.mjs', { cwd: scratchAppDir, encoding: 'utf8' });
  });

  // 7. Fresh Next.js App Router Verification
  runStep('Verify Fresh Next.js App Router build with packed tarball', () => {
    const nextAppDir = path.join(TEST_DIR, 'next-app-verify');
    fs.rmSync(nextAppDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(nextAppDir, 'app'), { recursive: true });

    fs.writeFileSync(path.join(nextAppDir, 'package.json'), JSON.stringify({
      name: 'next-app-verify',
      private: true,
      scripts: { build: 'next build' },
      dependencies: {
        next: '15.5.31',
        react: '19.3.1',
        'react-dom': '19.3.1',
        'oryn-ui': `file:${tarballPath}`
      },
      devDependencies: {
        '@types/node': '22.20.8',
        '@types/react': '19.3.0',
        '@types/react-dom': '19.3.0',
        typescript: '5.9.3'
      }
    }, null, 2));

    fs.writeFileSync(path.join(nextAppDir, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        lib: ['dom', 'dom.iterable', 'esnext'],
        skipLibCheck: true,
        module: 'esnext',
        moduleResolution: 'bundler',
        jsx: 'preserve'
      },
      include: ['**/*.ts', '**/*.tsx']
    }, null, 2));

    fs.writeFileSync(path.join(nextAppDir, 'app', 'layout.tsx'), `
      import 'oryn-ui/styles.css';
      export default function RootLayout({ children }: { children: React.ReactNode }) {
        return <html><body>{children}</body></html>;
      }
    `);

    fs.writeFileSync(path.join(nextAppDir, 'app', 'page.tsx'), `
      'use client';
      import { Button } from 'oryn-ui/button';
      import { Input } from 'oryn-ui/input';
      import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from 'oryn-ui/dialog';

      export default function Page() {
        return (
          <main>
            <Button variant="default">Button</Button>
            <Input placeholder="Input" />
            <Dialog>
              <DialogTrigger><Button>Open</Button></DialogTrigger>
              <DialogContent><DialogHeader><DialogTitle>Title</DialogTitle></DialogHeader></DialogContent>
            </Dialog>
          </main>
        );
      }
    `);

    execSync('npm install --no-audit --silent', { cwd: nextAppDir, stdio: 'pipe' });
    execSync('npm run build', { cwd: nextAppDir, stdio: 'pipe' });
  });

  // 8. Fresh Vite React TypeScript Verification
  runStep('Verify Fresh Vite + React build with packed tarball', () => {
    const viteAppDir = path.join(TEST_DIR, 'vite-app-verify');
    fs.rmSync(viteAppDir, { recursive: true, force: true });
    fs.mkdirSync(path.join(viteAppDir, 'src'), { recursive: true });

    fs.writeFileSync(path.join(viteAppDir, 'package.json'), JSON.stringify({
      name: 'vite-app-verify',
      private: true,
      type: 'module',
      scripts: { build: 'tsc && vite build' },
      dependencies: {
        react: '19.3.1',
        'react-dom': '19.3.1',
        'oryn-ui': `file:${tarballPath}`
      },
      devDependencies: {
        '@types/react': '19.3.0',
        '@types/react-dom': '19.3.0',
        '@vitejs/plugin-react': '4.7.0',
        typescript: '5.9.3',
        vite: '6.4.6'
      }
    }, null, 2));

    fs.writeFileSync(path.join(viteAppDir, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        useDefineForClassFields: true,
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        skipLibCheck: true,
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true
      },
      include: ['src']
    }, null, 2));

    fs.writeFileSync(path.join(viteAppDir, 'vite.config.ts'), `
      import { defineConfig } from 'vite';
      import react from '@vitejs/plugin-react';
      export default defineConfig({ plugins: [react()] });
    `);

    fs.writeFileSync(path.join(viteAppDir, 'index.html'), `
      <!doctype html>
      <html lang="en">
        <head><meta charset="UTF-8" /><title>Vite App</title></head>
        <body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body>
      </html>
    `);

    fs.writeFileSync(path.join(viteAppDir, 'src', 'main.tsx'), `
      import React from 'react';
      import ReactDOM from 'react-dom/client';
      import 'oryn-ui/styles.css';
      import { Button } from 'oryn-ui/button';
      import { Input } from 'oryn-ui/input';

      ReactDOM.createRoot(document.getElementById('root')!).render(
        <React.StrictMode>
          <Button variant="default">Button</Button>
          <Input placeholder="Input" />
        </React.StrictMode>
      );
    `);

    execSync('npm install --no-audit --silent', { cwd: viteAppDir, stdio: 'pipe' });
    execSync('npm run build', { cwd: viteAppDir, stdio: 'pipe' });
  });

  for (const fixture of [
    { name: 'React 18 and Tailwind 3', react: '18.3.1', types: '18.3.31', domTypes: '18.3.7', tailwind: '3.4.19' },
    { name: 'React 19 and Tailwind 4', react: '19.3.1', types: '19.3.0', domTypes: '19.3.0', tailwind: '4.3.3' },
  ]) {
    runStep(`Verify ${fixture.name} consumer and generated CSS`, () => {
      const cwd = path.join(TEST_DIR, `tailwind-${fixture.tailwind}`);
      fs.mkdirSync(cwd);
      const v4 = fixture.tailwind.startsWith('4.');
      fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({
        private: true,
        type: 'module',
        dependencies: {
          react: fixture.react,
          'react-dom': fixture.react,
          '@types/react': fixture.types,
          '@types/react-dom': fixture.domTypes,
          oryn: `file:${tarballPath}`,
          tailwindcss: fixture.tailwind,
          ...(v4 && { '@tailwindcss/postcss': fixture.tailwind, postcss: '8.5.32' }),
        },
      }));
      execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd, stdio: 'pipe' });
      fs.writeFileSync(path.join(cwd, 'consumer.ts'), "import { Button, Dialog } from 'oryn'; export { Button, Dialog };");
      execFileSync(process.execPath, [
        require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--target', 'ES2020',
        '--module', 'NodeNext', 'consumer.ts',
      ], { cwd, stdio: 'pipe' });
      execFileSync(process.execPath, ['--input-type=module', '-e', `
        import assert from 'node:assert/strict';
        import React from 'react';
        import { renderToString } from 'react-dom/server';
        import { Button } from 'oryn/button';
        assert.equal(React.version, '${fixture.react}');
        assert.match(renderToString(React.createElement(Button, null, 'Packed button')), /Packed button/);
      `], { cwd, stdio: 'pipe' });

      fs.writeFileSync(path.join(cwd, 'input.css'), v4 ? `
        @import "tailwindcss/theme.css" layer(theme);
        @import "tailwindcss/utilities.css" layer(utilities);
        @source "./node_modules/oryn/dist";
        @theme inline { --color-primary: hsl(var(--primary)); }
      ` : '@tailwind utilities;');
      if (v4) {
        fs.writeFileSync(path.join(cwd, 'compile.cjs'), `
          const fs = require('node:fs');
          const postcss = require('postcss');
          const tailwind = require('@tailwindcss/postcss');
          postcss([tailwind({ base: process.cwd(), optimize: true })])
            .process(fs.readFileSync('input.css', 'utf8'), { from: 'input.css' })
            .then(({ css }) => fs.writeFileSync('output.css', css))
            .catch((error) => { console.error(error); process.exitCode = 1 });
        `);
        execFileSync(process.execPath, ['compile.cjs'], { cwd, stdio: 'pipe' });
      } else {
        fs.writeFileSync(path.join(cwd, 'tailwind.config.cjs'), `
          module.exports = {
            content: ['./node_modules/oryn/dist/**/*.mjs'],
            corePlugins: { preflight: false },
            theme: { extend: { colors: { primary: 'hsl(var(--primary))' } } },
          };
        `);
        execFileSync(process.execPath, ['node_modules/tailwindcss/lib/cli.js', '-i', 'input.css', '-o', 'output.css', '--minify'], { cwd, stdio: 'pipe' });
      }
      const css = fs.readFileSync(path.join(cwd, 'output.css'), 'utf8');
      assert.match(css, /\.inline-flex\s*\{/);
      assert.ok(/\.bg-primary(?=[,\s{])/.test(css), "Primary color utility is missing");
      assert.ok(!/(?:\*|::after|::before)\s*\{[^}]*box-sizing:\s*border-box|h1,h2,h3,h4,h5,h6\s*\{[^}]*font-size:\s*inherit/.test(css), "Unexpected global Preflight selectors");
    });
  }

  console.log('\n========================================');
  if (failedTests === 0) {
    console.log('🎉 ALL INTEGRATION TESTS PASSED CLEANLY (13/13)!');
    console.log('========================================\n');
    process.exitCode = 0;
  } else {
    console.error(`💥 INTEGRATION TESTS FAILED: ${failedTests} step(s) failed!`);
    console.log('========================================\n');
    process.exitCode = 1;
  }
}
