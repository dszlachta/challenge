# Confidential assets

Home screen section for the user's cUSDC balance. The live path hides the amount until the user clicks See Balance. Unshield turns the full cUSDC balance back into USDC. The demo path reads a fake amount from demo data and does not call Zama.

## Zama

- `useHasPermit` checks whether the wallet already granted a permit for the cUSDC contract.
- `useGrantPermit` asks for that permit when it is missing.
- `useConfidentialBalance` decrypts the cUSDC balance after the permit is in place.
- `useUnshieldAll` unwraps the full cUSDC balance into USDC and finalizes the unwrap.
