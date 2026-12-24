# Zama confidential vaults demo

A simple demo of [Zama Confidential Vaults](https://www.zama.org/confidential-vaults). Shield USDC into cUSDC, deposit into a confidential vault group, and withdraw back to cUSDC.

**Code that integrates Zama features is marked with comments that start with `Zama:`.**

## Directory structure

```text
app/                   Bootstrap, wallet, Zama provider, and screen composition
home/                  Home screen
earn/                  Earn list
token/                 cUSDC Yield screen
success/               Transaction success screen
confidential-assets/   cUSDC balance, See Balance, and Unshield
shields/               Shield USDC into cUSDC
deposits/              Deposit cUSDC into the vault group
withdrawals/           Redeem vault shares for cUSDC
vaults/                Vault group, shares, batches, and claims
chain/                 Supported chains and contract addresses
tokens/                USDC and cUSDC helpers
ui/                    Presentational components
helpers/               Shared formatting and wallet helpers
tools/local-chain/     Dockerized Anvil chain for local development
demo-data.json         Demo balances and transaction ids
```

Each feature directory has its own README.

## Setup

Need Node 22.18 or newer and pnpm 11 or newer.

```bash
pnpm install
cp .env.example .env
```

Set `VITE_REOWN_PROJECT_ID` in `.env` to a project id from [Reown Dashboard](https://dashboard.reown.com). The app will not start without it.

## Run against Sepolia

```bash
ENV=dev pnpm dev
```

Open the Vite URL, turn **Demo mode** off, connect a wallet, and select **Sepolia** from the chain selector.

## Run against the local chain

The local chain also needs Docker. From the repository root:

```bash
pnpm local:up
ENV=dev pnpm dev
```

Turn **Demo mode** off, connect a wallet, and select **Anvil** from the chain selector. RPC is `http://127.0.0.1:8545`. After deploy, Anvil's first default wallet holds 5000 mock USDC.

Stop the chain with `pnpm local:down`. More helper detail is in [`tools/local-chain/README.md`](tools/local-chain/README.md).
