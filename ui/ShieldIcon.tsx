export function ShieldIcon({ size = "md" }: { size?: "sm" | "md" }) {
  if (size === "sm") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.2 6.5 8.3 3.8-1.1 6.5-4.2 6.5-8.3V6L12 3.5z" />
      </svg>
    );
  }

  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-card-border text-white">
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.2 6.5 8.3 3.8-1.1 6.5-4.2 6.5-8.3V6L12 3.5z" />
      </svg>
    </span>
  );
}
