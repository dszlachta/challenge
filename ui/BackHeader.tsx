export function BackHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="relative flex items-center justify-center px-5 pt-4 pb-3">
      <button
        type="button"
        aria-label="Back"
        className="absolute left-5 flex h-10 w-10 items-center justify-center rounded-full border border-card-border"
        onClick={onBack}
      >
        <BackIcon />
      </button>
      <h1 className="font-display text-[28px] leading-none text-gold">{title}</h1>
    </header>
  );
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M15 5 8 12l7 7" />
    </svg>
  );
}
