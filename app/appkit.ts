import { createAppKit } from "@reown/appkit/react";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { foundry, sepolia } from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { QueryClient } from "@tanstack/react-query";

const projectId = import.meta.env.VITE_REOWN_PROJECT_ID;
const localAnvilRpcUrl = "http://127.0.0.1:8545";

if (projectId === "") {
  throw new Error("VITE_REOWN_PROJECT_ID is not defined");
}

export const isDev = (import.meta.env.ENV ?? "").toLowerCase() === "dev";

const anvil = { ...foundry, name: "Anvil" };

export const networks = (isDev ? [sepolia, anvil] : [sepolia]) as [
  AppKitNetwork,
  ...AppKitNetwork[],
];

const customRpcUrls = isDev ? { "eip155:31337": [{ url: localAnvilRpcUrl }] } : undefined;

export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks,
  ssr: false,
  ...(customRpcUrls === undefined ? {} : { customRpcUrls }),
});

export const queryClient = new QueryClient();

createAppKit({
  adapters: [wagmiAdapter],
  networks,
  projectId,
  metadata: {
    name: "Lead",
    description: "Zama demo",
    url: window.location.origin,
    icons: [`${window.location.origin}/favicon.ico`],
  },
  themeMode: "dark",
  features: { email: false, socials: false },
  ...(customRpcUrls === undefined ? {} : { customRpcUrls }),
  ...(isDev ? { enableInjected: true, enableEIP6963: true, allowUnsupportedChain: true } : {}),
});
