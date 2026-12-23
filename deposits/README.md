# Deposits

Deposit cUSDC into the stable vault group. The live path submits a real vault deposit. The demo path waits briefly and then shows success.

## Zama

- `useDeposit` joins the vault group with the entered cUSDC amount.
- Returned batch ids are stored so the vaults feature can track and claim them later.
- `matchZamaError` turns SDK failures into a message on the form.
