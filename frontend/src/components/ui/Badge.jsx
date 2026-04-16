
// ============================================================
//  src/components/ui/Badge.jsx
// ============================================================
export default function Badge({ label, color }) {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        backgroundColor: color ? `${color}22` : "#f3f4f6",
        color: color || "#6b7280",
      }}
    >
      {label}
    </span>
  );
}
