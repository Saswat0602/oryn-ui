const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const pkg = require('../package.json');
const cli = require('./copy-component.cjs');
const { verifyRegistry } = require('./generate-registry.cjs');

const root = path.resolve(__dirname, '..');

function readDataFile(filename) {
  const text = fs.readFileSync(path.join(root, filename), 'utf8');
  const { outputText } = ts.transpileModule(text, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports }, { filename });
  return JSON.parse(JSON.stringify(exports));
}

const { componentManifest } = readDataFile('src/component.manifest.ts');
const { COMPONENT_REGISTRY } = readDataFile('docs/src/lib/component-registry.ts');
const names = componentManifest.map(({ name }) => name);
const subpaths = componentManifest.map(({ subpath }) => subpath);

assert.equal(new Set(names).size, names.length, 'Component identifiers must be unique');
assert.equal(new Set(subpaths).size, subpaths.length, 'Component subpaths must be unique');
assert.deepEqual(cli.componentManifest, componentManifest, 'Built CLI manifest differs from source; rebuild the library');
assert.deepEqual(Object.keys(COMPONENT_REGISTRY).sort(), [...names].sort(), 'Docs registry differs from the component manifest');

for (const { name, sourceFile, subpath } of componentManifest) {
  assert.ok(fs.statSync(path.join(root, sourceFile), { throwIfNoEntry: false })?.isFile(), `${name}: missing ${sourceFile}`);
  const entry = pkg.exports[subpath];
  assert.ok(entry?.default && entry.import?.types && entry.require?.types, `${name}: incomplete package export ${subpath}`);
  assert.ok(cli.getComponentSources(name).includes(sourceFile), `${name}: missing from CLI source graph`);
}

verifyRegistry();
console.log(`Manifest, package exports, docs, CLI, and static registry agree on ${names.length} components.`);
