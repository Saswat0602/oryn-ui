const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const pkg = require(path.join(root, 'package.json'));

function listSources(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? listSources(file) : [file];
  });
}

function exportPaths(conditions) {
  return typeof conditions === 'string'
    ? [conditions]
    : Object.values(conditions).flatMap(exportPaths);
}

const outputs = new Set([
  pkg.main,
  pkg.module,
  pkg.types,
  ...Object.values(pkg.exports).flatMap(exportPaths).filter((file) => file.startsWith("./dist/")),
  './dist/cli-manifest.cjs',
]);
const inputs = [
  ...listSources(path.join(root, 'src')),
  ...[
    'package.json', 'tsup.config.ts', 'tsconfig.json',
    'scripts/build-css.cjs', 'scripts/build-cli-manifest.cjs',
    'tailwind.config.js', 'tailwind.scoped.config.cjs', 'postcss.config.js',
  ].map((file) => path.join(root, file)),
];

const oldestOutput = Math.min(...[...outputs].map((file) =>
  fs.statSync(path.join(root, file), { throwIfNoEntry: false })?.mtimeMs ?? 0
));

if (inputs.some((file) => fs.statSync(file).mtimeMs > oldestOutput)) {
  console.log('[build-package] Building ORYN UI workspace package.');
  execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], {
    cwd: root,
    stdio: 'inherit',
  });
} else {
  console.log('[build-package] ORYN UI outputs are current.');
}
