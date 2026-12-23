# Local Zama chain helper

Development-only Anvil chain with forge-fhevm host contracts, mock USDC vaults, official confidential wrappers, and the Sepolia vault batcher/router sources.

Local cleartext mode is not confidential.

## Layout

```text
local-chain/
  src/mocks/          Mock USDC and ERC-4626 vaults
  foundry_scripts/    Foundry deploy scripts
  scripts/            TypeScript start, wait, fetch, and smoke-test scripts
  deployments/        Address file written at boot (`local.json`)
```

`foundry_scripts/` holds the Foundry deploy scripts. `scripts/` holds the TypeScript orchestration. Foundry is configured with `script = "foundry_scripts"` in `foundry.toml`.

Image build fetches third-party sources into gitignored directories: `vendor/`, `.forge-fhevm/`, and `dependencies/`.

## Start and stop

From the repository root (Docker, pnpm, and Node 22.18+):

```bash
pnpm local:up
pnpm local:test
pnpm local:down
```

`pnpm local:up` builds the image, starts one container, and waits until RPC `http://127.0.0.1:8545` answers and `tools/local-chain/deployments/local.json` exists. Host tests should read addresses from that file only.

`pnpm local:test` checks that the running helper is wired correctly and that mock USDC, vault deposit/redeem, and `cUSDC` wrap work. Start the chain first.

`pnpm local:down` removes the container. The next start is a fresh chain.

## Notes

- Chain ID `31337`.
- After deploy, Anvil's first default wallet `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` holds 5000 mock USDC.
- Two seeded mock ERC-4626 vaults share one `cUSDC` wrapper so a vault group can use the router.
- Third-party sources are fetched at image build from the pins in `pins.json`. They are not committed.
