import { defineVault, defineVaultGroup } from "@zama-fhe/sdk/vaults";
import { chainAddresses, type SupportedChainId } from "../chain/addresses";

/**
 * Returns the vault group configuration
 * @see https://docs.zama.org/protocol/sdk/vaults/deposits#id-1.-define-a-group
 */
export function stableVaultGroup(chainId: SupportedChainId) {
  const { vaults } = chainAddresses[chainId];
  // Zama: define a vault
  const alpha = defineVault({
    id: "alpha",
    chainId,
    batchers: { deposit: vaults.alpha.deposit, redeem: vaults.alpha.redeem },
  });
  // Zama: define a vault
  const beta = defineVault({
    id: "beta",
    chainId,
    batchers: { deposit: vaults.beta.deposit, redeem: vaults.beta.redeem },
  });

  // Zama: define a vault group
  return defineVaultGroup({ id: "stable", vaults: [alpha, beta] });
}
