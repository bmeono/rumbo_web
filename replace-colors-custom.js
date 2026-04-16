const fs = require('fs');
const path = require('path');

const frontendPath = path.join(__dirname, 'frontend', 'src');

const replacements = [
  // Tailwind cyan → custom red (#c7422f)
  { from: 'cyan-50', to: 'red-50' },
  { from: 'cyan-100', to: 'red-100' },
  { from: 'cyan-200', to: 'red-200' },
  { from: 'cyan-300', to: 'red-300' },
  { from: 'cyan-400', to: 'red-400' },
  { from: 'cyan-500', to: 'red-500' },
  { from: 'cyan-600', to: 'red-600' },
  { from: 'cyan-700', to: 'red-700' },
  { from: 'cyan-800', to: 'red-800' },
  { from: 'cyan-900', to: 'red-900' },
  // Gradients
  { from: 'from-cyan-', to: 'from-red-' },
  { from: 'to-cyan-', to: 'to-red-' },
  { from: 'via-cyan-', to: 'via-red-' },
  // Text
  { from: 'text-cyan-', to: 'text-red-' },
  { from: 'hover:text-cyan-', to: 'hover:text-red-' },
  // Backgrounds
  { from: 'bg-cyan-', to: 'bg-red-' },
  { from: 'hover:bg-cyan-', to: 'hover:bg-red-' },
  // Borders
  { from: 'border-cyan-', to: 'border-red-' },
  { from: 'hover:border-cyan-', to: 'hover:border-red-' },
  // Rings & focus
  { from: 'ring-cyan-', to: 'ring-red-' },
  { from: 'focus:ring-cyan-', to: 'focus:ring-red-' },
  { from: 'focus:border-cyan-', to: 'focus:border-red-' },
  { from: 'placeholder-cyan-', to: 'placeholder-red-' },
  // CSS hex values - #c7422f
  { from: '#0891b2', to: '#c7422f' }, // cyan-600 → custom red
  { from: '#0e7490', to: '#b91c1c' }, // cyan-700 → red-800
  { from: '#06b6d4', to: '#dc2626' }, // cyan-500 → red-600
  { from: '#ecfeff', to: '#fef2f2' }, // cyan-50 → red-50
  // rgba values
  { from: 'rgba(8, 145, 178', to: 'rgba(199, 66, 47' },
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

console.log('🎨 cyan → #c7422f...\n');
walkDir(frontendPath);
console.log('\n✅ Listo!');