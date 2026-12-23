import { web } from "@zama-fhe/sdk/web";
import { createConfig as createZamaConfig } from "@zama-fhe/react-sdk/wagmi";
import { sepolia as sepoliaFhe, anvil as anvilFhe } from "@zama-fhe/sdk/chains";
import type { Config as WagmiConfig } from "wagmi";
import { cleartext } from "@zama-fhe/sdk";

export function getZamaConfig(wagmiConfig: WagmiConfig) {
  return createZamaConfig({
    chains: [{ ...sepoliaFhe }, { ...anvilFhe }],
    wagmiConfig,
    relayers: { [sepoliaFhe.id]: web(), [anvilFhe.id]: cleartext() },
  });
}
