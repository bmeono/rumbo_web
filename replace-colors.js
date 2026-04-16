// ============================================================
//  replace-colors.js  —  Script para cambiar orange → teal
// ============================================================
// Este script reemplaza todos los colores orange por teal en archivos JSX
// NO afecta la funcionalidad, solo el color visual

const fs = require('fs');
const path = require('path');

const frontendPath = path.join(__dirname, 'frontend', 'src');

// Mapeo de colores: orange → teal
const replacements = [
  { from: 'orange-50', to: 'teal-50' },
  { from: 'orange-100', to: 'teal-100' },
  { from: 'orange-200', to: 'teal-200' },
  { from: 'orange-300', to: 'teal-300' },
  { from: 'orange-400', to: 'teal-400' },
  { from: 'orange-500', to: 'teal-500' },
  { from: 'orange-600', to: 'teal-600' },
  { from: 'orange-700', to: 'teal-700' },
  { from: 'orange-800', to: 'teal-800' },
  { from: 'orange-900', to: 'teal-900' },
  //gradients
  { from: 'from-orange-400', to: 'from-teal-400' },
  { from: 'from-orange-500', to: 'from-teal-500' },
  { from: 'from-orange-600', to: 'from-teal-600' },
  { from: 'to-orange-500', to: 'to-teal-500' },
  { from: 'to-red-500', to: 'to-teal-600' },
  { from: 'via-orange-500', to: 'via-teal-500' },
  // text colors
  { from: 'text-orange-', to: 'text-teal-' },
  { from: 'hover:text-orange-', to: 'hover:text-teal-' },
  // bg colors
  { from: 'bg-orange-', to: 'bg-teal-' },
  { from: 'hover:bg-orange-', to: 'hover:bg-teal-' },
  // border colors
  { from: 'border-orange-', to: 'border-teal-' },
  { from: 'hover:border-orange-', to: 'hover:border-teal-' },
  // ring colors
  { from: 'ring-orange-', to: 'ring-teal-' },
  { from: 'focus:ring-orange-', to: 'focus:ring-teal-' },
  // focus colors
  { from: 'focus:border-orange-', to: 'focus:border-teal-' },
  // placeholder
  { from: 'placeholder-orange-', to: 'placeholder-teal-' },
];

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Solo procesar archivos JSX
  if (!filePath.endsWith('.jsx')) return;
  
  replacements.forEach(({ from, to }) => {
    // Reemplazar todas las ocurrencias
    const regex = new RegExp(from, 'g');
    if (content.includes(from)) {
      content = content.replace(regex, to);
      modified = true;
    }
  });
  
  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Actualizado: ${filePath}`);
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

console.log('🎨 Reemplazando colores orange → teal...\n');
walkDir(frontendPath);
console.log('\n✅ 完成! (Listo!)');