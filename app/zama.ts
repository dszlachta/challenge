import { web } from "@zama-fhe/sdk/web";
import { createConfig as createZamaConfig } from "@zama-fhe/react-sdk/wagmi";
import { sepolia as sepoliaFhe, anvil as anvilFhe } from "@zama-fhe/sdk/chains";
import type { Config as WagmiConfig } from "wagmi";
import { cleartext } from "@zama-fhe/sdk";
import { chainAddresses } from "../chain/addresses";

/**
 * Creates a new Zama configuration to be passed to the Zama Provider.
 * Supported chains are Sepolia and Anvil. Anvil is for local development
 * and uses the `cleartext` relayer.
 */
export function getZamaConfig(wagmiConfig: WagmiConfig) {
  // Zama: create the SDK config
  return createZamaConfig({
    // Zama: attach the vault router to each supported chain
    chains: [
      { ...sepoliaFhe, vaultRouterAddress: chainAddresses[sepoliaFhe.id].router },
      { ...anvilFhe, vaultRouterAddress: chainAddresses[anvilFhe.id].router },
    ],
    wagmiConfig,
    relayers: {
      // Zama: use the web relayer on Sepolia
      [sepoliaFhe.id]: web(),
      // Zama: use the cleartext relayer on Anvil
      [anvilFhe.id]: cleartext(),
    },
  });
}
