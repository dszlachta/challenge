export function SuccessView({ txId, onClose }: { txId: string; onClose: () => void }) {
  const explorerTxUrl = `https://sepolia.etherscan.io/tx/${txId}`;

  return (
    <div className="flex h-full flex-col px-5 pt-8 pb-6">
      <h1 className="text-center font-display text-[28px] leading-none text-white">Success</h1>

      <div className="mt-16 flex flex-col items-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-apy text-black">
          <CheckIcon />
        </div>
        <p className="mt-8 text-center text-[15px] text-muted">Transaction submitted</p>
        <a
          href={explorerTxUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 break-all text-center text-[15px] text-[#7aa2ff]"
        >
          View on Sepolia explorer
        </a>
      </div>

      <button
        type="button"
        className="mt-auto rounded-full bg-gold py-3.5 text-[16px] text-black"
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-12 w-12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
    >
      <path d="M5 12.5 10 17.5 19 7.5" />
    </svg>
  );
}
