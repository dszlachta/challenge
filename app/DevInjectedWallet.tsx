import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { useEffect, useRef } from "react";
import { useConnect, useConnectors } from "wagmi";

export function DevInjectedWallet() {
  const { walletProvider } = useAppKitProvider("eip155");
  const { isConnected, status } = useAppKitAccount();
  const { mutate: connect } = useConnect();
  const connectors = useConnectors();
  const attempted = useRef(false);

  useEffect(() => {
    if (attempted.current) {
      return undefined;
    }

    if (status === "connecting" || status === "reconnecting") {
      return undefined;
    }

    if (isConnected || walletProvider !== undefined) {
      attempted.current = true;
      return undefined;
    }

    const injectedConnector =
      connectors.find((connector) => connector.id === "injected") ??
      connectors.find((connector) => connector.type === "injected");

    if (injectedConnector === undefined) {
      return undefined;
    }

    attempted.current = true;
    connect({ connector: injectedConnector });
    return undefined;
  }, [connect, connectors, isConnected, status, walletProvider]);

  return null;
}
