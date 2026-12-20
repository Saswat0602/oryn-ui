const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const destination = path.resolve(process.argv[2] ?? '.');
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'oryn-release-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

try {
  for (const source of [
    'src', 'scripts', 'package.json', 'tsconfig.json', 'tsup.config.ts', '.npmignore',
    'tailwind.config.js', 'tailwind.scoped.config.cjs', 'postcss.config.js', 'LICENSE', 'README.md',
  ]) {
    fs.cpSync(path.join(root, source), path.join(staging, source), { recursive: true });
  }
  fs.symlinkSync(path.join(root, 'node_modules'), path.join(staging, 'node_modules'), 'junction');
  execFileSync(npm, ['run', 'build'], { cwd: staging, stdio: ['ignore', 2, 2] });
  fs.mkdirSync(destination, { recursive: true });
  const pack = execFileSync(npm, ['pack', '--json', '--pack-destination', destination], {
    cwd: staging,
    encoding: 'utf8',
  });
  process.stdout.write(pack);
} finally {
  fs.rmSync(staging, { recursive: true, force: true });
}
