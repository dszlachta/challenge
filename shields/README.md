# Shields

Convert public USDC into confidential cUSDC. The live path sends a real shield transaction. The demo path shows a fixed amount, waits briefly, and then shows success.

## Zama

- `useShield` wraps USDC into the cUSDC token for the current chain.
- The success screen uses the transaction hash returned by that call.
