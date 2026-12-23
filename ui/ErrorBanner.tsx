type ErrorBannerProps = { message: string; onDismiss: () => void };

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="absolute inset-x-5 bottom-8 rounded-[18px] border border-card-border bg-[#2a1c1c] px-4 py-3 text-[14px] text-white shadow-lg">
      <p>{message}</p>
      <button type="button" className="mt-2 text-gold" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
}
