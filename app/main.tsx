import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { WagmiProvider } from "wagmi";
import { App } from "./App";
import { queryClient, wagmiAdapter } from "./appkit";
import "./index.css";
import { getZamaConfig } from "./zama";
import { ZamaProvider } from "@zama-fhe/react-sdk";

const root = document.getElementById("root");
if (root === null) {
  throw new TypeError("Missing #root element");
}

const zamaConfig = getZamaConfig(wagmiAdapter.wagmiConfig);

createRoot(root).render(
  <StrictMode>
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {/* Zama: provide the SDK config to the app */}
        <ZamaProvider config={zamaConfig}>
          <App />
        </ZamaProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>,
);
