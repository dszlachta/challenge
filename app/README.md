# App

Bootstrap and screen composition. This folder starts the React app, wraps wallet and Zama providers, and shows one screen at a time.

- `main.tsx` mounts the app.
- `App.tsx` owns demo mode, wallet connection, and navigation.
- `PhoneShell.tsx` and `BottomNav.tsx` are the shared chrome.
- `appkit.ts` configures Reown. In `ENV=dev` it also offers Anvil.
- `zama.ts` builds the Zama SDK config for Sepolia and Anvil.
- `DevChainSelect.tsx` lets a connected wallet switch chain in development.
