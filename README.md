# Zama confidential vaults demo

A simple demo of [Zama Confidential Vaults](https://www.zama.org/confidential-vaults). Shield USDC into cUSDC, deposit into a confidential vault group, and withdraw back to cUSDC.

**Code that integrates Zama features is marked with comments that start with `Zama:`.**

# Challenge
## Links
- [Hosted app](https://challenge.dawidsz.workers.dev)
- [Video](https://drive.google.com/file/d/1rNv3kir8EMEcpyU8OkiikRBBzvxVgWW5) - access controlled

## Partner overview
I've picked ether.fi as a fictional partner, because their use-case is similar to Raycash.

In this scenario, they want to add DeFi products and Zama got contacted by Louise and Paul from their team.

I structured the video using hero's journey pattern:
1. Setting the stage by describing their problem: privacy is hard, especially with compliance,
1. Call to adventure: explaining why current solutions don't fit,
1. Transformation: show how Confidential Vaults can help,
1. Social proof: mentioning existing integrations while emphasizing the one that's most similar to their needs.

I gave examples of 3 solutions that don't work and 3 existing integrations because of the Rule of Three.

I created a demo app that looks like their own. Integrated shielding tokens and confidential vaults, so they can see
how easy it is to add Zama's functionality and that it fits their product.

## Versions
- SDK version: 3.10 (latest)
- Vault: 0x5964855395836727Cf62E32d534B54Ccd855eB03 (deposit), 0xd06F2a95A810F25745f9dCC1EBb8755877A81726 (redeem)
- Token address: 0x9b5Cd13b8eFbB58Dc25A05CF411D8056058aDFfF (USDC), 0x7c5BF43B851c1dff1a4feE8dB225b87f2C223639 (cUSDC)

## Transactions
1. Shield USDC: https://sepolia.etherscan.io/tx/0x9baa30c1322fa12646dcfd4baaf45125aa65e1210591322883aa465cb5fc3218
2. Deposit: https://sepolia.etherscan.io/tx/0x2d3b1e026bc55411aeab72181bb043b270649ce314ed587bf88a3cb7cd774157
3. Withdraw: https://sepolia.etherscan.io/tx/0x6fb9ad1333ea0382ee0e196339c56769962b2b1cd5ef762e6bf2a038af4e01d5
4. Unshield: https://sepolia.etherscan.io/tx/0x8c8fe8cd31ee0f43218a84fcc70444c01d7fdd13254873e77ddac92719d8a23f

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
