# Withdrawals

Redeem vault shares for cUSDC. The live path submits a real vault redeem. The demo path waits briefly and then shows success.

## Zama

- `useRedeem` joins the redeem side of the vault group with the entered share amount.
- Returned batch ids are stored so the vaults feature can track and claim the cUSDC payout later.
- `matchZamaError` turns SDK failures into a message on the form.
