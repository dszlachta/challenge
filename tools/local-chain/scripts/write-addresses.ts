import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type LocalAddresses = {
  usdc: string;
  cUsdc: string;
  registry: string;
  router: string;
  vaultA: string;
  vaultB: string;
  cShareA: string;
  cShareB: string;
  depositBatcherA: string;
  redeemBatcherA: string;
  depositBatcherB: string;
  redeemBatcherB: string;
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function writeAddresses(addresses: LocalAddresses): string {
  const outPath = join(root, "deployments/local.json");
  mkdirSync(dirname(outPath), { recursive: true });
  const body = {
    chainId: 31337,
    rpcUrl: "http://127.0.0.1:8545",
    deployer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    fhevm: {
      acl: "0x50157CFfD6bBFA2DECe204a89ec419c23ef5755D",
      executor: "0xe3a9105a3a932253A70F126eb1E3b589C643dD24",
      kmsVerifier: "0x901F8942346f7AB3a01F6D7613119Bca447Bb030",
      inputVerifier: "0x36772142b74871f255CbD7A3e89B401d3e45825f",
    },
    usdc: addresses.usdc,
    cUsdc: addresses.cUsdc,
    registry: addresses.registry,
    router: addresses.router,
    vaults: [
      {
        id: "vault-a",
        vault: addresses.vaultA,
        cShare: addresses.cShareA,
        depositBatcher: addresses.depositBatcherA,
        redeemBatcher: addresses.redeemBatcherA,
      },
      {
        id: "vault-b",
        vault: addresses.vaultB,
        cShare: addresses.cShareB,
        depositBatcher: addresses.depositBatcherB,
        redeemBatcher: addresses.redeemBatcherB,
      },
    ],
  };
  writeFileSync(outPath, `${JSON.stringify(body, null, 2)}\n`);
  return outPath;
}
