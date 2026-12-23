import { sepolia } from "@reown/appkit/networks";
import { chainDisplay, useSupportedChainId } from "../chain/chain";
import { FormTitle } from "../ui/FormTitle";
import { PrimaryButton } from "../ui/PrimaryButton";

export function SuccessView({
  txId,
  demoMode,
  onClose,
}: {
  txId: string;
  demoMode: boolean;
  onClose: () => void;
}) {
  const liveChainId = useSupportedChainId();
  const chainId = demoMode ? sepolia.id : liveChainId;
  const network = chainDisplay[chainId];
  const explorerTxUrl = network.explorerTxUrl?.(txId);

  return (
    <div className="flex h-full flex-col px-5 pt-8 pb-6">
      <FormTitle>Success</FormTitle>

      <div className="mt-16 flex flex-col items-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-apy text-black">
          <CheckIcon />
        </div>
        <p className="mt-8 text-center text-[15px] text-muted">Transaction submitted</p>
        {explorerTxUrl === undefined ? (
          <p className="mt-3 break-all text-center text-[15px] text-[#7aa2ff]">{txId}</p>
        ) : (
          <a
            href={explorerTxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 break-all text-center text-[15px] text-[#7aa2ff]"
          >
            {network.explorerLabel}
          </a>
        )}
      </div>

      <PrimaryButton className="mt-auto w-full" onClick={onClose}>
        Close
      </PrimaryButton>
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
