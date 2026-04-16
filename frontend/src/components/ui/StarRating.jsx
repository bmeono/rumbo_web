
// ============================================================
//  src/components/ui/StarRating.jsx
// ============================================================
export default function StarRating({ valor = 0, pequeño = false }) {
  const tam = pequeño ? "text-xs" : "text-sm";
  return (
    <div className={`flex items-center gap-0.5 ${tam}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(valor) ? "text-yellow-400" : "text-gray-200"}>
          ★
        </span>
      ))}
      <span className="text-gray-400 ml-1">{Number(valor).toFixed(1)}</span>
    </div>
  );
}
