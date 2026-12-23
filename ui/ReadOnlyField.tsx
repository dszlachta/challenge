type ReadOnlyFieldProps = { label: string; value: string; spaced?: boolean };

export function ReadOnlyField({ label, value, spaced = false }: ReadOnlyFieldProps) {
  if (spaced) {
    return (
      <>
        <p className="mt-8 text-[15px] text-muted">{label}</p>
        <div className="mt-2 rounded-[18px] bg-card px-4 py-2 text-[16px] text-white">{value}</div>
      </>
    );
  }

  return (
    <label className="mt-8 block text-[15px] text-muted">
      {label}
      <div className="mt-2 rounded-[18px] bg-card px-4 py-2 text-[16px] text-white">{value}</div>
    </label>
  );
}
