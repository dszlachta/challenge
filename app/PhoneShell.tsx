import { useAppKitAccount, useDisconnect } from "@reown/appkit/react";
import type { ReactNode } from "react";

type PhoneShellProps = {
  children: ReactNode;
  demoMode: boolean;
  onDemoModeChange: (demoMode: boolean) => void;
};

export function PhoneShell({ children, demoMode, onDemoModeChange }: PhoneShellProps) {
  const { address, isConnected } = useAppKitAccount();
  const { disconnect } = useDisconnect();

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <div className="flex items-center justify-end gap-3 border-b border-card-border px-4 py-3 text-sm">
        <div className="flex items-center gap-2 text-white">
          <span id="demo-mode-label">Demo mode</span>
          <button
            type="button"
            role="switch"
            aria-checked={demoMode}
            aria-labelledby="demo-mode-label"
            className={`relative h-6 w-11 rounded-full ${demoMode ? "bg-gold" : "bg-pill-active"}`}
            onClick={() => {
              onDemoModeChange(!demoMode);
            }}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white ${demoMode ? "right-0.5" : "left-0.5"}`}
            />
          </button>
        </div>
        {isConnected && address !== undefined ? (
          <div className="flex items-center gap-2 text-white">
            <span>{shortenAddress(address)}</span>
            <button
              type="button"
              className="cursor-pointer rounded-full border border-card-border px-2.5 py-0.5"
              onClick={() => {
                void disconnect();
                onDemoModeChange(true);
              }}
            >
              Disconnect
            </button>
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 justify-center pb-6">
        <div className="flex h-[874px] w-[390px] flex-col overflow-hidden bg-phone text-white">
          {children}
        </div>
      </div>
    </div>
  );
}

function shortenAddress(address: string): string {
  if (address.length <= 13) {
    return address;
  }

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}
