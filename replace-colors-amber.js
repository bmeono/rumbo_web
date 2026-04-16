const fs = require('fs');
const path = require('path');

const frontendPath = path.join(__dirname, 'frontend', 'src');

const replacements = [
  { from: 'teal-50', to: 'amber-50' },
  { from: 'teal-100', to: 'amber-100' },
  { from: 'teal-200', to: 'amber-200' },
  { from: 'teal-300', to: 'amber-300' },
  { from: 'teal-400', to: 'amber-400' },
  { from: 'teal-500', to: 'amber-500' },
  { from: 'teal-600', to: 'amber-600' },
  { from: 'teal-700', to: 'amber-700' },
  { from: 'teal-800', to: 'amber-800' },
  { from: 'teal-900', to: 'amber-900' },
  { from: 'from-teal-', to: 'from-amber-' },
  { from: 'to-teal-', to: 'to-amber-' },
  { from: 'via-teal-', to: 'via-amber-' },
  { from: 'text-teal-', to: 'text-amber-' },
  { from: 'hover:text-teal-', to: 'hover:text-amber-' },
  { from: 'bg-teal-', to: 'bg-amber-' },
  { from: 'hover:bg-teal-', to: 'hover:bg-amber-' },
  { from: 'border-teal-', to: 'border-amber-' },
  { from: 'hover:border-teal-', to: 'hover:border-amber-' },
  { from: 'ring-teal-', to: 'ring-amber-' },
  { from: 'focus:ring-teal-', to: 'focus:ring-amber-' },
  { from: 'focus:border-teal-', to: 'focus:border-amber-' },
  { from: 'placeholder-teal-', to: 'placeholder-amber-' },
  { from: '#0d9488', to: '#b45309' },
  { from: '#0f766e', to: '#92400e' },
  { from: '#14b8a6', to: '#d97706' },
  { from: '#f0fdfa', to: '#fffbeb' },
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  if (!filePath.endsWith('.jsx')) return;
  
  replacements.forEach(({ from, to }) => {
    const regex = new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    if (content.includes(from)) {
      content = content.replace(regex, to);
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ ${path.basename(filePath)}`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.jsx')) {
      processFile(filePath);
    }
  });
}

console.log('🎨 teal → amber...\n');
walkDir(frontendPath);
console.log('\n✅ Listo!');