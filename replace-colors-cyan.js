const fs = require('fs');
const path = require('path');

const frontendPath = path.join(__dirname, 'frontend', 'src');

const replacements = [
  // Tailwind amber colors → cyan (ocean blue)
  { from: 'amber-50', to: 'cyan-50' },
  { from: 'amber-100', to: 'cyan-100' },
  { from: 'amber-200', to: 'cyan-200' },
  { from: 'amber-300', to: 'cyan-300' },
  { from: 'amber-400', to: 'cyan-400' },
  { from: 'amber-500', to: 'cyan-500' },
  { from: 'amber-600', to: 'cyan-600' },
  { from: 'amber-700', to: 'cyan-700' },
  { from: 'amber-800', to: 'cyan-800' },
  { from: 'amber-900', to: 'cyan-900' },
  // Gradients
  { from: 'from-amber-', to: 'from-cyan-' },
  { from: 'to-amber-', to: 'to-cyan-' },
  { from: 'via-amber-', to: 'via-cyan-' },
  // Text
  { from: 'text-amber-', to: 'text-cyan-' },
  { from: 'hover:text-amber-', to: 'hover:text-cyan-' },
  // Backgrounds
  { from: 'bg-amber-', to: 'bg-cyan-' },
  { from: 'hover:bg-amber-', to: 'hover:bg-cyan-' },
  // Borders
  { from: 'border-amber-', to: 'border-cyan-' },
  { from: 'hover:border-amber-', to: 'hover:border-cyan-' },
  // Rings & focus
  { from: 'ring-amber-', to: 'ring-cyan-' },
  { from: 'focus:ring-amber-', to: 'focus:ring-cyan-' },
  { from: 'focus:border-amber-', to: 'focus:border-cyan-' },
  { from: 'placeholder-amber-', to: 'placeholder-cyan-' },
  // CSS hex values
  { from: '#b45309', to: '#0891b2' }, // amber-700 → cyan-600
  { from: '#92400e', to: '#0e7490' }, // amber-800 → cyan-700
  { from: '#d97706', to: '#06b6d4' }, // amber-600 → cyan-500
  { from: '#fffbeb', to: '#ecfeff' }, // amber-50 → cyan-50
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

console.log('🎨 amber → cyan (azul mar)...\n');
walkDir(frontendPath);
console.log('\n✅ Listo!');