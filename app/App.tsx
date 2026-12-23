import { useAppKit, useAppKitAccount, useAppKitNetwork, useDisconnect } from "@reown/appkit/react";
import { sepolia } from "@reown/appkit/networks";
import { useEffect, useRef, useState } from "react";
import { isDev } from "./appkit";
import { DepositView } from "../deposits/DepositView";
import { demoDepositTxId, demoShieldTxId, demoWithdrawTxId } from "../demo-data";
import { ShieldView } from "../shields/ShieldView";
import { WithdrawalView } from "../withdrawals/WithdrawalView";
import { DevInjectedWallet } from "./DevInjectedWallet";
import { EarnView } from "./EarnView";
import { HomeView } from "./HomeView";
import { PhoneShell } from "./PhoneShell";
import { SuccessView } from "./SuccessView";
import { TokenView } from "./TokenView";
import type { ViewId } from "./views";

type SuccessSource = "deposit" | "withdrawal" | "shield";

export function App() {
  const { open, close } = useAppKit();
  const { address, isConnected, status } = useAppKitAccount();
  const { disconnect } = useDisconnect();
  const { chainId, switchNetwork } = useAppKitNetwork();
  const [view, setView] = useState<ViewId>("home");
  const [demoPreference, setDemoPreference] = useState(true);
  const [successSource, setSuccessSource] = useState<SuccessSource>("deposit");
  const requestedSepolia = useRef(false);
  const walletActive = isConnected || status === "connecting" || status === "reconnecting";
  const [walletWasActive, setWalletWasActive] = useState(walletActive);
  const demoMode = !walletActive && demoPreference;

  if (walletActive !== walletWasActive) {
    setWalletWasActive(walletActive);
    if (!walletActive) {
      setDemoPreference(true);
    }
  }

  // TODO: use the submitted transaction hash once deposit and withdraw return one.
  const successTxId =
    successSource === "deposit"
      ? demoDepositTxId
      : successSource === "withdrawal"
        ? demoWithdrawTxId
        : demoShieldTxId;

  useEffect(() => {
    if (isDev) {
      return undefined;
    }

    if (!isConnected) {
      requestedSepolia.current = false;
      return undefined;
    }

    if (requestedSepolia.current || chainId === undefined) {
      return undefined;
    }

    requestedSepolia.current = true;

    if (Number(chainId) === sepolia.id) {
      return undefined;
    }

    void switchNetwork(sepolia).finally(() => {
      void close();
    });
    return undefined;
  }, [chainId, close, isConnected, switchNetwork]);

  useEffect(() => {
    if (isConnected) {
      void close();
    }
    return undefined;
  }, [close, isConnected]);

  function handleDemoModeChange(nextDemoMode: boolean) {
    if (nextDemoMode) {
      setDemoPreference(true);
      if (isConnected) {
        void disconnect();
      }
      return;
    }

    setDemoPreference(false);
    if (!isConnected) {
      void open();
    }
  }

  function openHome() {
    setView("home");
  }

  function openEarn() {
    setView("earn");
  }

  return (
    <PhoneShell demoMode={demoMode} onDemoModeChange={handleDemoModeChange}>
      {isDev ? <DevInjectedWallet /> : null}
      {view === "home" ? (
        <HomeView
          demoMode={demoMode}
          walletAddress={address}
          onShield={() => {
            setView("shield");
          }}
          onHome={openHome}
          onEarn={openEarn}
        />
      ) : null}
      {view === "earn" ? (
        <EarnView
          onOpenToken={() => {
            setView("token");
          }}
          onHome={openHome}
          onEarn={openEarn}
        />
      ) : null}
      {view === "token" ? (
        <TokenView
          onBack={openEarn}
          onDeposit={() => {
            setView("deposit");
          }}
          onWithdraw={() => {
            setView("withdrawal");
          }}
          onHome={openHome}
          onEarn={openEarn}
        />
      ) : null}
      {view === "deposit" ? (
        <DepositView
          demoMode={demoMode}
          walletAddress={address}
          onCancel={() => {
            setView("token");
          }}
          onSuccess={() => {
            setSuccessSource("deposit");
            setView("success");
          }}
        />
      ) : null}
      {view === "withdrawal" ? (
        <WithdrawalView
          demoMode={demoMode}
          walletAddress={address}
          onCancel={() => {
            setView("token");
          }}
          onSuccess={() => {
            setSuccessSource("withdrawal");
            setView("success");
          }}
        />
      ) : null}
      {view === "shield" ? (
        <ShieldView
          demoMode={demoMode}
          walletAddress={address}
          onCancel={openHome}
          onSuccess={() => {
            setSuccessSource("shield");
            setView("success");
          }}
        />
      ) : null}
      {view === "success" ? (
        <SuccessView
          txId={successTxId}
          onClose={() => {
            setView(successSource === "shield" ? "home" : "token");
          }}
        />
      ) : null}
    </PhoneShell>
  );
}
