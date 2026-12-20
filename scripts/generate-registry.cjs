const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { componentManifest, getComponentSources } = require('./copy-component.cjs');

const root = path.resolve(__dirname, '..');
const packageMetadata = require('../package.json');
const registryFile = path.join(root, 'docs/public/registry.json');

function packageImports(files) {
  const packages = new Set();
  for (const source of files) {
    const file = ts.createSourceFile(source, fs.readFileSync(path.join(root, source), 'utf8'), ts.ScriptTarget.Latest);
    for (const node of file.statements) {
      if ((!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) || !node.moduleSpecifier) continue;
      const specifier = node.moduleSpecifier.text;
      if (specifier.startsWith('.') || specifier.startsWith('node:')) continue;
      const parts = specifier.split('/');
      packages.add(parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/'));
    }
  }
  return [...packages].sort();
}

function registryContents() {
  const { name, version, dependencies, peerDependencies, peerDependenciesMeta } = packageMetadata;
  const items = componentManifest.map((item) => {
    const files = getComponentSources(item.name);
    const imports = packageImports(files);
    const docsUrl = `/docs/components/${item.name}`;
    for (const imported of imports) {
      if (!Object.hasOwn(dependencies, imported) && !Object.hasOwn(peerDependencies, imported)) {
        throw new Error(`${item.name} uses an undeclared runtime dependency: ${imported}`);
      }
    }
    return {
      id: item.name,
      title: item.title,
      description: item.description,
      category: item.category,
      status: item.status,
      subpath: item.subpath,
      importPath: `${name}/${item.subpath.slice(2)}`,
      exports: item.exports,
      sourceFile: item.sourceFile,
      sourceDependencies: files.filter((file) => file !== item.sourceFile).sort(),
      dependencies: Object.fromEntries(imports.filter((dependency) => Object.hasOwn(dependencies, dependency))
        .map((dependency) => [dependency, dependencies[dependency]])),
      peerDependencies: Object.fromEntries(imports.filter((dependency) => Object.hasOwn(peerDependencies, dependency))
        .map((dependency) => [dependency, {
          range: peerDependencies[dependency],
          optional: peerDependenciesMeta?.[dependency]?.optional === true,
        }])),
      docsUrl,
      examplesUrl: `${docsUrl}#examples`,
      install: { npm: `npm install ${name}`, source: `npx ${name} add ${item.name}` },
    };
  });
  return JSON.stringify({ schemaVersion: 1, package: { name, version }, items }, null, 2) + '\n';
}

function verifyRegistry() {
  if (!fs.existsSync(registryFile) || fs.readFileSync(registryFile, 'utf8') !== registryContents()) {
    throw new Error('Docs registry is out of date. Run npm run generate:registry after building the library.');
  }
}

if (require.main === module) {
  if (process.argv.includes('--check')) verifyRegistry();
  else fs.writeFileSync(registryFile, registryContents());
  console.log(`Registry JSON validated for ${componentManifest.length} components.`);
}

module.exports = { verifyRegistry };
