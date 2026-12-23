# Vaults

Stable vault group used by deposit and withdraw, plus the Token screen for shares, batches, and claims. The demo path shows a fake share balance and does not call Zama.

## Zama

- `defineVault` and `defineVaultGroup` describe the alpha and beta vaults for the current chain.
- `useConfidentialBalance`, with `useHasPermit` and `useGrantPermit`, decrypts the alpha cShare balance.
- `useBatch` reads stored deposit and redeem batch status.
- `useClaim` claims finalized batches: deposit claims pay cShares, redeem claims pay cUSDC.
- Batch ids from deposit and redeem are kept in localStorage because later status and claim calls need them.
