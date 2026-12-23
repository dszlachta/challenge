type MaxButtonProps = { disabled?: boolean; onClick?: () => void };

export function MaxButton({ disabled = false, onClick }: MaxButtonProps) {
  if (onClick === undefined) {
    return (
      <span className="rounded-full border border-card-border px-2.5 py-0.5 text-white">Max</span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      className="rounded-full border border-card-border px-2.5 py-0.5 text-white"
      onClick={onClick}
    >
      Max
    </button>
  );
}
