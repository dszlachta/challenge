import { useAppKit, useAppKitAccount, useDisconnect } from "@reown/appkit/react";
import { useEffect, useState } from "react";
import { DemoDepositView } from "../deposits/DemoDepositView";
import { DepositView } from "../deposits/DepositView";
import { demoDepositTxId, demoShieldTxId, demoWithdrawTxId } from "../demo-data";
import { parseWalletAddress } from "../helpers/walletAddress";
import { DemoShieldView } from "../shields/DemoShieldView";
import { ShieldView } from "../shields/ShieldView";
import { DemoWithdrawalView } from "../withdrawals/DemoWithdrawalView";
import { WithdrawalView } from "../withdrawals/WithdrawalView";
import { EarnView } from "../earn/EarnView";
import { HomeView } from "../home/HomeView";
import { SuccessView } from "../success/SuccessView";
import { TokenView } from "../token/TokenView";
import { PhoneShell } from "./PhoneShell";
import type { ViewId } from "./views";

type SuccessSource = "deposit" | "withdrawal" | "shield" | "unshield";

export function App() {
  // Wallet modal and connection state from Reown.
  const { open, close } = useAppKit();
  const { address, isConnected, status } = useAppKitAccount();
  const { disconnect } = useDisconnect();

  // Current screen, demo preference, and the last success transaction.
  const [view, setView] = useState<ViewId>("home");
  const [demoPreference, setDemoPreference] = useState(true);
  const [successSource, setSuccessSource] = useState<SuccessSource>("deposit");
  const [successTxId, setSuccessTxId] = useState(demoDepositTxId);

  // Demo mode stays on only while no wallet is connecting or connected.
  const walletActive = isConnected || status === "connecting" || status === "reconnecting";
  const [walletWasActive, setWalletWasActive] = useState(walletActive);
  const demoMode = !walletActive && demoPreference;
  // Parse the wallet address once before any screen uses it.
  const walletAddress = parseWalletAddress(address);

  // Disconnecting the wallet turns demo mode back on.
  if (walletActive !== walletWasActive) {
    setWalletWasActive(walletActive);
    if (!walletActive) {
      setDemoPreference(true);
    }
  }

  // Close the connect modal after the wallet connects.
  useEffect(() => {
    if (isConnected) {
      void close();
    }
    return undefined;
  }, [close, isConnected]);

  // Demo on disconnects the wallet. Demo off opens the connect modal.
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

  // Screen navigation used by the views below.
  function openHome() {
    setView("home");
  }

  function openEarn() {
    setView("earn");
  }

  function openToken() {
    setView("token");
  }

  return (
    <PhoneShell
      demoMode={demoMode}
      walletAddress={walletAddress}
      onDemoModeChange={handleDemoModeChange}
    >
      {/* Show one screen at a time. Live deposit, withdraw, and shield need a parsed wallet address. */}
      {view === "home" ? (
        <HomeView
          demoMode={demoMode}
          walletAddress={walletAddress}
          onShield={() => {
            setView("shield");
          }}
          onUnshield={(txHash) => {
            setSuccessSource("unshield");
            setSuccessTxId(txHash);
            setView("success");
          }}
          onHome={openHome}
          onEarn={openEarn}
        />
      ) : null}
      {view === "earn" ? (
        <EarnView onOpenToken={openToken} onHome={openHome} onEarn={openEarn} />
      ) : null}
      {view === "token" ? (
        <TokenView
          demoMode={demoMode}
          walletAddress={walletAddress}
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
      {/* Demo screens use fake data. Live screens call Zama. */}
      {view === "deposit" ? (
        demoMode ? (
          <DemoDepositView
            onCancel={openToken}
            onSuccess={() => {
              setSuccessSource("deposit");
              setSuccessTxId(demoDepositTxId);
              setView("success");
            }}
          />
        ) : walletAddress === undefined ? null : (
          <DepositView
            walletAddress={walletAddress}
            onCancel={openToken}
            onSuccess={(txHash) => {
              setSuccessSource("deposit");
              setSuccessTxId(txHash);
              setView("success");
            }}
          />
        )
      ) : null}
      {view === "withdrawal" ? (
        demoMode ? (
          <DemoWithdrawalView
            onCancel={openToken}
            onSuccess={() => {
              setSuccessSource("withdrawal");
              setSuccessTxId(demoWithdrawTxId);
              setView("success");
            }}
          />
        ) : walletAddress === undefined ? null : (
          <WithdrawalView
            walletAddress={walletAddress}
            onCancel={openToken}
            onSuccess={(txHash) => {
              setSuccessSource("withdrawal");
              setSuccessTxId(txHash);
              setView("success");
            }}
          />
        )
      ) : null}
      {view === "shield" ? (
        demoMode ? (
          <DemoShieldView
            onCancel={openHome}
            onSuccess={() => {
              setSuccessSource("shield");
              setSuccessTxId(demoShieldTxId);
              setView("success");
            }}
          />
        ) : walletAddress === undefined ? null : (
          <ShieldView
            walletAddress={walletAddress}
            onCancel={openHome}
            onSuccess={(txHash) => {
              setSuccessSource("shield");
              setSuccessTxId(txHash);
              setView("success");
            }}
          />
        )
      ) : null}
      {/* Success uses a demo tx id in demo mode and the real hash otherwise. */}
      {view === "success" ? (
        <SuccessView
          txId={successTxId}
          demoMode={demoMode}
          onClose={() => {
            setView(successSource === "shield" || successSource === "unshield" ? "home" : "token");
          }}
        />
      ) : null}
    </PhoneShell>
  );
}
