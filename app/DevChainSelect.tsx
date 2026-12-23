import { foundry, sepolia } from "@reown/appkit/networks";
import { useConnection, useSwitchChain } from "wagmi";
import { isSupportedChainId } from "../chain/addresses";

const anvil = { ...foundry, name: "Anvil" };

export function DevChainSelect() {
  const { chainId } = useConnection();
  const { mutate: switchChain, isPending } = useSwitchChain();
  const value = chainId !== undefined && isSupportedChainId(chainId) ? String(chainId) : "";

  return (
    <select
      aria-label="Chain"
      className="rounded-full border border-card-border bg-transparent px-2.5 py-0.5 text-white"
      disabled={isPending}
      value={value}
      onChange={(event) => {
        const nextChainId = Number(event.target.value);
        if (!isSupportedChainId(nextChainId) || nextChainId === chainId) {
          return;
        }

        switchChain({ chainId: nextChainId });
      }}
    >
      {value === "" ? <option value="">Chain</option> : null}
      <option value={String(anvil.id)}>{anvil.name}</option>
      <option value={String(sepolia.id)}>{sepolia.name}</option>
    </select>
  );
}
