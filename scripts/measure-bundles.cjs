const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { gzipSync } = require('node:zlib');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const fixtures = {
  button: "import { Button } from 'oryn-ui/button'; mount(<Button>Save</Button>);",
  overlay: "import { Dialog, DialogTrigger, DialogContent } from 'oryn-ui/dialog'; mount(<Dialog><DialogTrigger>Open</DialogTrigger><DialogContent>Settings</DialogContent></Dialog>);",
  mixed: "import { Button, Dialog } from 'oryn-ui'; import { DialogContent, DialogTrigger } from 'oryn-ui/dialog'; mount(<Dialog><DialogTrigger asChild><Button>Open</Button></DialogTrigger><DialogContent>Settings</DialogContent></Dialog>);",
  chart: "import { Chart } from 'oryn-ui/chart'; mount(<Chart data={[{ label: 'Jan', value: 10 }]} />);",
};

function measure(buffers) {
  return {
    bytes: buffers.reduce((total, item) => total + item.length, 0),
    gzipBytes: buffers.reduce((total, item) => total + gzipSync(item).length, 0),
  };
}

function docsRoutes() {
  const next = path.join(root, 'docs', '.next');
  return Object.fromEntries(['index', 'docs/getting-started', 'docs/components/button', 'docs/components/chart', 'docs/examples'].map((route) => {
    const html = fs.readFileSync(path.join(next, 'server/app', `${route}.html`), 'utf8');
    const assets = [...new Set([...html.matchAll(/"\/_next\/(static\/[^"?#]+\.(?:js|css))"/g)].map((match) => match[1]))];
    const readAssets = (extension) => assets.filter((asset) => asset.endsWith(extension)).map((asset) => fs.readFileSync(path.join(next, decodeURIComponent(asset))));
    return [route === 'index' ? '/' : `/${route}`, { js: measure(readAssets('.js')), css: measure(readAssets('.css')) }];
  }));
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'oryn-measure-'));
try {
  const [pack] = JSON.parse(process.argv[2]
    ? fs.readFileSync(process.argv[2], 'utf8')
    : execFileSync(process.execPath, [path.join(__dirname, 'pack-release.cjs'), scratch], { cwd: root, encoding: 'utf8' }));
  const consumers = Object.fromEntries(Object.entries(fixtures).map(([name, source]) => {
    const result = esbuild.buildSync({
      stdin: {
        contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import 'oryn-ui/styles.css';
          const mount = (node) => createRoot(document.getElementById('root')).render(node); ${source}`,
        loader: 'jsx',
        resolveDir: root,
      },
      outdir: scratch,
      bundle: true,
      minify: true,
      // Splitting can produce bare imports that package sideEffects intentionally drops.
      logOverride: { 'ignored-bare-import': 'silent' },
      write: false,
      external: ['react', 'react-dom', 'react-dom/client'],
    });
    return [name, {
      js: measure(result.outputFiles.filter((file) => file.path.endsWith('.js')).map((file) => file.contents)),
      css: measure(result.outputFiles.filter((file) => file.path.endsWith('.css')).map((file) => file.contents)),
    }];
  }));
  const metrics = {
    package: { bytes: pack.unpackedSize, gzipBytes: pack.size },
    consumers,
    docs: docsRoutes(),
  };
  console.log(JSON.stringify(metrics, null, 2));

  if (process.env.ORYN_CHECK_BUDGETS === '1') {
    const maxGzip = { button: 12000, overlay: 18000, mixed: 25000, chart: 30000 };
    for (const [name, limit] of Object.entries(maxGzip)) {
      if (consumers[name].js.gzipBytes > limit) throw new Error(`${name} exceeds ${limit} gzip JS bytes`);
    }
    if (metrics.package.gzipBytes > 1600000) throw new Error('Tarball exceeds 1,600,000 compressed bytes');
    if (consumers.button.css.gzipBytes > 15000) throw new Error('Compiled stylesheet exceeds 15,000 gzip bytes');
  }
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
