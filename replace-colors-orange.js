const fs = require('fs');
const path = require('path');

const frontendPath = path.join(__dirname, 'frontend', 'src');

// Use orange-600 (#ea580c) as the main color - darker orange
const replacements = [
  // Tailwind red → orange
  { from: 'red-50', to: 'orange-50' },
  { from: 'red-100', to: 'orange-100' },
  { from: 'red-200', to: 'orange-200' },
  { from: 'red-300', to: 'orange-300' },
  { from: 'red-400', to: 'orange-400' },
  { from: 'red-500', to: 'orange-500' },
  { from: 'red-600', to: 'orange-600' },
  { from: 'red-700', to: 'orange-700' },
  { from: 'red-800', to: 'orange-800' },
  { from: 'red-900', to: 'orange-900' },
  // Gradients
  { from: 'from-red-', to: 'from-orange-' },
  { from: 'to-red-', to: 'to-orange-' },
  { from: 'via-red-', to: 'via-orange-' },
  // Text
  { from: 'text-red-', to: 'text-orange-' },
  { from: 'hover:text-red-', to: 'hover:text-orange-' },
  // Backgrounds
  { from: 'bg-red-', to: 'bg-orange-' },
  { from: 'hover:bg-red-', to: 'hover:bg-orange-' },
  // Borders
  { from: 'border-red-', to: 'border-orange-' },
  { from: 'hover:border-red-', to: 'hover:border-orange-' },
  // Rings & focus
  { from: 'ring-red-', to: 'ring-orange-' },
  { from: 'focus:ring-red-', to: 'focus:ring-orange-' },
  { from: 'focus:border-red-', to: 'focus:border-orange-' },
  { from: 'placeholder-red-', to: 'placeholder-orange-' },
  // CSS hex values
  { from: '#c7422f', to: '#ea580c' }, // custom red → orange-600
  { from: '#b91c1c', to: '#c2410c' }, // red-800 → orange-700
  { from: '#dc2626', to: '#f97316' }, // red-600 → orange-500
  { from: '#fef2f2', to: '#fff7ed' }, // red-50 → orange-50
  // rgba
  { from: 'rgba(199, 66, 47', to: 'rgba(234, 88, 12' },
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

console.log('🎨 red → orange (naranja oscuro)...\n');
walkDir(frontendPath);
console.log('\n✅ Listo!');