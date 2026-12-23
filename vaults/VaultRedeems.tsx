import { useSupportedChainId } from "../chain/chain";
import type { WalletAddress } from "../helpers/walletAddress";
import { isVaultBatcher, loadBatches } from "./batches";
import { ClaimCusdc } from "./ClaimShares";
import { StoredBatches } from "./StoredBatches";

/**
 * A list of redeem batches
 */
export function VaultRedeems({ walletAddress }: { walletAddress: WalletAddress }) {
  const chainId = useSupportedChainId();
  const batches = loadBatches(walletAddress).filter(
    (batch) => batch.chainId === chainId && isVaultBatcher(chainId, batch.batcher, "redeem"),
  );

  if (batches.length === 0) {
    return null;
  }

  return (
    <section className="mt-4 rounded-[22px] bg-[#2a241c] px-5 py-5">
      <p className="text-[17px] text-white">Redeem tokens</p>
      <StoredBatches walletAddress={walletAddress} direction="redeem" />
      <ClaimCusdc walletAddress={walletAddress} />
    </section>
  );
}
