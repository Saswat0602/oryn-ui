#!/usr/bin/env node

/**
 * ORYN Smart Component Distributor CLI
 * Usage:
 *   npx oryn-ui add <component-name> [--path <dir>] [--overwrite] [--dry-run]
 *   npx oryn-ui list
 *   npx oryn-ui add --all
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const { componentManifest } = require('../dist/cli-manifest.cjs');
const componentPaths = new Map(componentManifest.map((item) => [item.sourceFile, item.name]));
const COMPONENT_REGISTRY = Object.fromEntries(componentManifest.map((item) => [item.name, item]));

// Aliases for user convenience (e.g. datatable -> data-table)
const ALIASES = {
  'inputotp': 'input-otp',
  'radiogroup': 'radio-group',
  'datetimepicker': 'datetime-picker',
  'date-picker': 'datetime-picker',
  'datepicker': 'datetime-picker',
  'layout': 'layout-shell',
  'scrollarea': 'scroll-area',
  'datatable': 'data-table',
  'navigationmenu': 'navigation-menu',
  'alertdialog': 'alert-dialog',
  'dropdownmenu': 'dropdown-menu',
  'contextmenu': 'context-menu',
  'hovercard': 'hover-card',
  'aspectratio': 'aspect-ratio',
  'buttongroup': 'button-group',
  'inputgroup': 'input-group',
  'passwordinput': 'password-input',
  'numberinput': 'number-input',
  'emptystate': 'empty-state',
  'multiselect': 'multi-select',
  'daterangepicker': 'date-range-picker',
  'timepicker': 'time-picker',
  'fileupload': 'file-upload',
  'statcard': 'stat-card',
  'treeview': 'tree-view',
  'promptinput': 'prompt-input',
  'messagebubble': 'message-bubble',
  'reasoningdisclosure': 'reasoning-disclosure',
  'toolcallcard': 'tool-call-card'
};

function normalizeName(name) {
  const lower = name.toLowerCase().trim();
  if (Object.hasOwn(COMPONENT_REGISTRY, lower)) return lower;
  if (Object.hasOwn(ALIASES, lower)) return ALIASES[lower];
  const withoutHyphens = lower.replace(/-/g, '');
  if (ALIASES[withoutHyphens]) return ALIASES[withoutHyphens];
  for (const key of Object.keys(COMPONENT_REGISTRY)) {
    if (key.replace(/-/g, '') === withoutHyphens) return key;
  }
  return null;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    command: null,
    targetComponent: null,
    targetDir: path.join(process.cwd(), 'components', 'ui', 'oryn'),
    all: false,
    dryRun: false,
    overwrite: false,
    style: 'monochrome',
    styleSpecified: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === 'init') {
      options.command = 'init';
    } else if (arg === '--help' || arg === '-h') {
      options.command = 'help';
    } else if (arg === 'list') {
      options.command = 'list';
    } else if (arg === 'add') {
      options.command = 'add';
      if (args[i + 1] && !args[i + 1].startsWith('-')) {
        options.targetComponent = args[++i];
      }
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--overwrite') {
      options.overwrite = true;
    } else if (arg === '--copy') {
      // Explicit copy flag
      options.copy = true;
    } else if (arg === '--style' || arg.startsWith('--style=')) {
      let styleVal = '';
      if (arg.startsWith('--style=')) {
        styleVal = arg.slice(8);
      } else if (args[i + 1] && !args[i + 1].startsWith('-')) {
        styleVal = args[++i];
      }
      const s = styleVal.toLowerCase().trim();
      if (s === 'normal' || s === 'blue' || s === 'vibrant') {
        options.style = 'normal';
        options.styleSpecified = true;
      } else if (s === 'monochrome' || s === 'bw' || s === 'zinc' || s === 'black-and-white' || s === 'b&w') {
        options.style = 'monochrome';
        options.styleSpecified = true;
      }
    } else if (arg === '--path' || arg === '-p') {
      if (args[i + 1]) {
        options.targetDir = path.resolve(process.cwd(), args[++i]);
      }
    } else if (!arg.startsWith('-') && !options.targetComponent && !options.command) {
      options.command = 'add';
      options.targetComponent = arg;
    }
  }

  return options;
}

function printHelp() {
  console.log(`
ORYN Component CLI (oryn-ui)

Commands:
  npx oryn-ui init [--style <monochrome|normal>]   Initialize project with styles, components.json, and utils
  npx oryn-ui list                                 List all components by category
  npx oryn-ui add <component>                     Copy component and its dependencies
  npx oryn-ui add --all                           Copy all components

Options:
  --style <name>      Base color palette: monochrome (B&W Zinc) or normal (Vibrant Blue)
  --copy              Explicitly copy source code into project (default behavior)
  --path, -p <dir>    Custom destination directory (default: components/ui/oryn)
  --overwrite         Overwrite files if they already exist
  --dry-run           Preview which files would be copied without writing to disk
`);
}

function listComponents() {
  console.log(`\n📦 ORYN UI Available Components (${Object.keys(COMPONENT_REGISTRY).length} Total):\n`);
  const categories = {};
  for (const [name, info] of Object.entries(COMPONENT_REGISTRY)) {
    if (!categories[info.category]) categories[info.category] = [];
    categories[info.category].push({ name, desc: info.description });
  }

  for (const [cat, list] of Object.entries(categories)) {
    console.log(`  \x1b[1m\x1b[34m${cat}\x1b[0m (${list.length} components):`);
    for (const item of list) {
      console.log(`    \x1b[32m${item.name.padEnd(20)}\x1b[0m ${item.desc}`);
    }
    console.log('');
  }
}

function resolveLocalImport(source, specifier) {
  const candidate = path.resolve(path.dirname(source), specifier);
  for (const file of [candidate + '.ts', candidate + '.tsx', path.join(candidate, 'index.ts'), path.join(candidate, 'index.tsx')]) {
    if (fs.existsSync(file)) return file;
  }
  throw new Error(`Source file missing for "${specifier}" imported by ${source}`);
}

function destinationFor(source, targetDir) {
  const packagePath = path.relative(rootDir, source).split(path.sep).join('/');
  const name = componentPaths.get(packagePath);
  return path.join(targetDir, name ? `${name}.tsx` : packagePath.slice('src/'.length));
}

function collectFiles(source, targetDir, files) {
  if (files.has(source)) return;
  const dest = destinationFor(source, targetDir);
  if (!fs.existsSync(source)) throw new Error(`Source file missing: ${source}`);
  const file = { dest, content: fs.readFileSync(source, 'utf8') };
  files.set(source, file);
  file.content = file.content.replace(/(\bfrom\s+)(['"])(\.[^'"]+)\2/g, (_match, prefix, quote, specifier) => {
    const dependency = resolveLocalImport(source, specifier);
    collectFiles(dependency, targetDir, files);
    const relative = path.relative(path.dirname(dest), destinationFor(dependency, targetDir))
      .split(path.sep).join('/').replace(/\.tsx?$/, '');
    return `${prefix}${quote}${relative.startsWith('.') ? relative : './' + relative}${quote}`;
  });
}

function copyFileSafe(src, dest, overwrite, dryRun, transform = null) {
  if (fs.existsSync(dest) && !overwrite) {
    return { status: 'skipped', reason: 'exists' };
  }

  if (dryRun) {
    return { status: 'would_copy' };
  }

  const dir = path.dirname(dest);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (transform) {
    const content = fs.readFileSync(src, 'utf8');
    const transformed = transform(content);
    fs.writeFileSync(dest, transformed, 'utf8');
  } else {
    fs.copyFileSync(src, dest);
  }

  return { status: 'copied' };
}

async function askUserStyle() {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      return resolve('monochrome');
    }
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    console.log('\n🎨 Choose base color palette for your project:');
    console.log('   1) \x1b[1mB&W / Monochrome\x1b[0m (Zinc — Sleek black & white aesthetic) [Default]');
    console.log('   2) \x1b[1mNormal / Vibrant\x1b[0m (Classic blue SaaS accent)');
    rl.question('\nSelect [1-2] (default: 1): ', (answer) => {
      rl.close();
      const trimmed = answer.trim().toLowerCase();
      if (trimmed === '2' || trimmed === 'normal' || trimmed === 'blue') {
        resolve('normal');
      } else {
        resolve('monochrome');
      }
    });
  });
}

function getStyleTokens(style) {
  if (style === 'normal') {
    return `/* ORYN UI Theme: Normal (Vibrant Blue) */
:root, [data-style="normal"] {
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --ring: 221.2 83.2% 53.3%;
  --accent: 210 40% 96.1%;
  --accent-foreground: 222.2 47.4% 11.2%;
}

.dark, .dark[data-style="normal"], [data-style="normal"].dark {
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 0 0% 100%;
  --ring: 217.2 91.2% 59.8%;
  --accent: 217.2 32.6% 17.5%;
  --accent-foreground: 210 40% 98%;
}
`;
  }
  return `/* ORYN UI Theme: B&W / Monochrome (Shadcn Zinc) */
:root, [data-style="monochrome"] {
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --ring: 240 5.9% 10%;
  --accent: 240 4.8% 95.9%;
  --accent-foreground: 240 5.9% 10%;
}

.dark, .dark[data-style="monochrome"], [data-style="monochrome"].dark {
  --primary: 0 0% 98%;
  --primary-foreground: 240 5.9% 10%;
  --ring: 240 4.9% 83.9%;
  --accent: 240 3.7% 15.9%;
  --accent-foreground: 0 0% 98%;
}
`;
}

async function initProject(options, rootDir) {
  console.log('\n🚀 Initializing ORYN UI in your project...\n');
  const cwd = process.cwd();

  // 1. Determine style
  let selectedStyle = options.style || 'monochrome';
  if (!options.styleSpecified && process.stdin.isTTY) {
    selectedStyle = await askUserStyle();
  }

  const baseColor = selectedStyle === 'monochrome' ? 'zinc' : 'blue';
  console.log(`\n🎨 Configuring base palette: \x1b[1m${selectedStyle === 'monochrome' ? 'B&W (Monochrome Zinc)' : 'Normal (Vibrant Blue)'}\x1b[0m`);

  // 2. Ensure lib/utils.ts exists
  const utilsDir = path.join(cwd, 'lib');
  const utilsPath = path.join(utilsDir, 'utils.ts');
  if (!fs.existsSync(utilsPath)) {
    fs.mkdirSync(utilsDir, { recursive: true });
    const templateUtils = fs.readFileSync(path.join(rootDir, 'src', 'lib', 'utils.ts'), 'utf8');
    fs.writeFileSync(utilsPath, templateUtils, 'utf8');
    console.log('  ✓ Created lib/utils.ts');
  } else {
    console.log('  - lib/utils.ts already exists');
  }

  // 3. Ensure components/ui directory exists
  const componentsUiDir = path.join(cwd, 'components', 'ui');
  if (!fs.existsSync(componentsUiDir)) {
    fs.mkdirSync(componentsUiDir, { recursive: true });
    console.log('  ✓ Created components/ui directory');
  }

  // 4. Detect CSS file
  const possibleCssFiles = [
    'app/globals.css',
    'src/app/globals.css',
    'src/index.css',
    'src/styles.css',
    'styles/globals.css'
  ];

  let detectedCss = null;
  for (const f of possibleCssFiles) {
    const full = path.join(cwd, f);
    if (fs.existsSync(full)) {
      detectedCss = f;
      break;
    }
  }

  // 5. Create or update components.json
  const configPath = path.join(cwd, 'components.json');
  const configContent = {
    "$schema": "https://oryn-ui.com/schema.json",
    "style": selectedStyle,
    "tailwind": {
      "config": "tailwind.config.js",
      "css": detectedCss || "app/globals.css",
      "baseColor": baseColor
    },
    "aliases": {
      "components": "@/components",
      "utils": "@/lib/utils",
      "ui": "@/components/ui"
    }
  };
  fs.writeFileSync(configPath, JSON.stringify(configContent, null, 2) + '\n', 'utf8');
  console.log(`  ✓ Generated components.json (style: "${selectedStyle}", baseColor: "${baseColor}")`);

  // 6. Inject theme tokens into detected CSS if needed
  if (detectedCss) {
    const fullCss = path.join(cwd, detectedCss);
    let cssContent = fs.readFileSync(fullCss, 'utf8');
    if (!cssContent.includes('--primary') && !cssContent.includes('oryn-ui/styles.css')) {
      cssContent += '\n' + getStyleTokens(selectedStyle);
      fs.writeFileSync(fullCss, cssContent, 'utf8');
      console.log(`  ✓ Injected ${selectedStyle} theme tokens into ${detectedCss}`);
    } else {
      console.log(`  - Detected existing theme tokens in ${detectedCss}`);
    }
  }

  console.log(`\n🎉 ORYN UI initialized successfully with \x1b[1m${selectedStyle === 'monochrome' ? 'B&W (Monochrome Zinc)' : 'Normal (Vibrant Blue)'}\x1b[0m!`);
  console.log('\nUsage:');
  console.log(`  1. Set your root HTML element: <html lang="en" data-style="${selectedStyle}">`);
  console.log(`     Or wrap with ThemeProvider: <ThemeProvider defaultStyle="${selectedStyle}">`);
  console.log('  2. For Tailwind v4, add to your CSS:');
  console.log('     @source "../node_modules/oryn-ui/dist";');
  console.log('  3. Add components to your project anytime:');
  console.log('     npx oryn-ui add button');
  console.log('     npx oryn-ui add dialog\n');
}

async function main() {
  const options = parseArgs();

  if (options.command === 'help') {
    printHelp();
    process.exit(0);
  }

  if (options.command === 'init') {
    await initProject(options, rootDir);
    process.exit(0);
  }

  if (options.command === 'list') {
    listComponents();
    process.exit(0);
  }

  if (options.all) {
    console.log(`\n🚀 Copying all ${componentManifest.length} components to ${options.targetDir}...\n`);
    const files = new Map();
    for (const { sourceFile } of componentManifest) {
      collectFiles(path.join(rootDir, sourceFile), options.targetDir, files);
    }
    writeFiles(files, options);
    console.log(`\nSuccessfully processed ${componentManifest.length} components in ${options.targetDir}.\n`);
    return;
  }

  if (!options.targetComponent) {
    printHelp();
    process.exit(1);
  }

  const normalized = normalizeName(options.targetComponent);
  if (!normalized) {
    console.error(`\n❌ Component "${options.targetComponent}" not found.`);
    console.log(`Run "npx oryn-ui list" to view all available components.\n`);
    process.exit(1);
  }

  console.log(`\n📦 Installing \x1b[1m${normalized}\x1b[0m to ${options.targetDir}...`);
  if (options.dryRun) {
    console.log(`   [DRY RUN MODE — No files will be written]\n`);
  }

  const files = new Map();
  collectFiles(path.join(rootDir, COMPONENT_REGISTRY[normalized].sourceFile), options.targetDir, files);
  writeFiles(files, options);
  const [exportName] = COMPONENT_REGISTRY[normalized].exports;
  console.log(`\n🎉 Installation complete!`);
  console.log(`Usage:`);
  console.log(`  import { ${exportName} } from './${path.relative(process.cwd(), options.targetDir)}/${normalized}'\n`);
}

function writeFiles(files, options) {
  for (const [file, { dest, content }] of files) {
    const { status } = copyFileSafe(file, dest, options.overwrite, options.dryRun, () => content);
    const label = path.relative(process.cwd(), dest);
    if (status === 'copied') console.log(`  ✓ Created ${label}`);
    else if (status === 'would_copy') console.log(`  [dry-run] Would create ${label}`);
    else console.log(`  - Skipped ${label} (already exists, use --overwrite)`);
  }
}

function getComponentSources(name) {
  const component = COMPONENT_REGISTRY[name];
  if (!Object.hasOwn(COMPONENT_REGISTRY, name)) throw new Error(`Unknown component: ${name}`);
  const files = new Map();
  collectFiles(path.join(rootDir, component.sourceFile), rootDir, files);
  return [...files.keys()].map((file) => path.relative(rootDir, file).split(path.sep).join('/'));
}

module.exports = { getComponentSources, componentManifest };

if (require.main === module) {
  main().catch((error) => {
    console.error(`ORYN UI: ${error.message}`);
    process.exitCode = 1;
  });
}
