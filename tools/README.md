# Tools

Development helpers for this repository. Product code, if added later, owns the repo root. Helpers stay under `tools/`.

## local-chain

[`local-chain/`](local-chain/) is a Dockerized local Zama chain for host tests.

It starts one container that:

1. Runs Anvil on chain ID `31337`
2. Deploys forge-fhevm host contracts in local cleartext mode
3. Deploys mock USDC, two seeded ERC-4626 vaults, official confidential wrappers, a wrapper registry, vault batchers, and a vault router

Local cleartext mode is not confidential. That is expected.

After startup, host tests should read addresses only from [`local-chain/deployments/local.json`](local-chain/deployments/local.json). The RPC URL is `http://127.0.0.1:8545`.

### Layout

```text
tools/
  local-chain/
    src/mocks/          Mock USDC and ERC-4626 vaults
    foundry_scripts/    Foundry deploy scripts
    scripts/            TypeScript start, wait, fetch, and smoke-test scripts
    deployments/        Address file written at boot (`local.json`)
```

`foundry_scripts/` holds the Foundry deploy scripts. `scripts/` holds the TypeScript orchestration. Image build also fetches vendor sources into gitignored directories such as `vendor/` and `.forge-fhevm/`.

### Requirements

- Docker
- pnpm
- Node 22.18 or newer

Foundry does not need to be installed on the host. The image builds and deploys the contracts.

### Run

From the repository root:

```bash
pnpm local:up
pnpm local:test
pnpm local:down
```

- `pnpm local:up` builds the image, starts the container, and waits until RPC answers and `local.json` exists.
- `pnpm local:test` checks that the running helper is wired correctly and that mock USDC, vault deposit/redeem, and `cUSDC` wrap work. Start the chain first.
- `pnpm local:down` stops and removes the container. The next start is a fresh chain.

Other helper commands:

```bash
pnpm local:wait
pnpm local:logs
```

`pnpm local:wait` waits for an already started chain. `pnpm local:logs` follows container logs.

The same commands can be run from the helper directory:

```bash
pnpm --dir tools/local-chain run up
pnpm --dir tools/local-chain run test
pnpm --dir tools/local-chain run down
```

More helper detail is in [`local-chain/README.md`](local-chain/README.md).
