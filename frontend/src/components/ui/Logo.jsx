// ============================================================
//  src/components/ui/Logo.jsx
// ============================================================
export default function Logo({ size = 40 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="50" cy="50" r="45" fill="#f97316" />
      <circle cx="50" cy="50" r="40" fill="white" />
      <circle cx="50" cy="50" r="35" stroke="#f97316" strokeWidth="2" fill="none" />
      
      {/* Marcas de grados */}
      <line x1="50" y1="8" x2="50" y2="15" stroke="#f97316" strokeWidth="3" />
      <line x1="50" y1="85" x2="50" y2="92" stroke="#f97316" strokeWidth="2" />
      <line x1="8" y1="50" x2="15" y2="50" stroke="#f97316" strokeWidth="2" />
      <line x1="85" y1="50" x2="92" y2="50" stroke="#f97316" strokeWidth="2" />
      
      {/* Flecha norte */}
      <polygon points="50,18 42,50 50,45 58,50" fill="#ef4444" />
      
      {/* Flecha sur */}
      <polygon points="50,82 42,50 50,55 58,50" fill="#1e293b" />
      
      {/* Centro */}
      <circle cx="50" cy="50" r="5" fill="#f97316" />
      <circle cx="50" cy="50" r="2" fill="white" />
      
      {/* Letras N, S, E, W */}
      <text x="50" y="28" textAnchor="middle" fill="#ef4444" fontSize="8" fontWeight="bold">N</text>
      <text x="50" y="78" textAnchor="middle" fill="#1e293b" fontSize="6" fontWeight="bold">S</text>
      <text x="78" y="53" textAnchor="middle" fill="#1e293b" fontSize="6" fontWeight="bold">E</text>
      <text x="22" y="53" textAnchor="middle" fill="#1e293b" fontSize="6" fontWeight="bold">W</text>
    </svg>
  );
}
