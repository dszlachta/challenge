type DetailRowProps = { label: string; value: string; spaced?: boolean };

export function DetailRow({ label, value, spaced = false }: DetailRowProps) {
  return (
    <div className={`flex items-center justify-between text-[15px] ${spaced ? "mt-3" : "mt-5"}`}>
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}
