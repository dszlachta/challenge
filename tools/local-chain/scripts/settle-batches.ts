import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Vault = { id: string; depositBatcher: string; redeemBatcher: string };

type LocalJson = {
  rpcUrl: string;
  fhevm: { acl: string; executor: string; kmsVerifier: string };
  vaults: Vault[];
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const addressFile = join(root, "deployments/local.json");
const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const mockKmsSignerPk = "0x388b7680e4e1afa06efbfd45cdd1fe39f3c6af381df6555a19661f283b97de91";
const intervalMs = 10_000;
const once = process.argv.includes("--once");
const zeroHandle = `0x${"0".repeat(64)}`;

function fail(message: string): never {
  throw new Error(message);
}

function cast(args: string[], rpcUrl?: string): string {
  const full = rpcUrl === undefined ? args : [...args, "--rpc-url", rpcUrl];
  const result = spawnSync("cast", full, { encoding: "utf8" });
  if (result.status !== 0) {
    fail(`cast ${args.join(" ")} failed: ${(result.stderr || result.stdout).trim()}`);
  }
  return result.stdout.trim();
}

function first(value: string): string {
  return value.split(/\s+/)[0] ?? "";
}

function loadAddresses(): LocalJson {
  if (!existsSync(addressFile)) fail(`missing ${addressFile}`);
  return JSON.parse(readFileSync(addressFile, "utf8")) as LocalJson;
}

function keccak(value: string): string {
  return first(cast(["keccak", value]));
}

function abiEncode(signature: string, ...args: string[]): string {
  return first(cast(["abi-encode", signature, ...args]));
}

function padUint256(value: bigint): string {
  return `0x${value.toString(16).padStart(64, "0")}`;
}

function strip0x(value: string): string {
  return value.startsWith("0x") ? value.slice(2) : value;
}

function batchersOf(data: LocalJson): string[] {
  return data.vaults.flatMap((vault) => [vault.depositBatcher, vault.redeemBatcher]);
}

function readUint(rpcUrl: string, to: string, sig: string, ...args: string[]): bigint {
  return BigInt(first(cast(["call", to, sig, ...args], rpcUrl)));
}

function readBytes32(rpcUrl: string, to: string, sig: string, ...args: string[]): string {
  return first(cast(["call", to, sig, ...args], rpcUrl)).toLowerCase();
}

function send(rpcUrl: string, to: string, sig: string, ...args: string[]): void {
  cast(["send", to, sig, ...args, "--private-key", privateKey], rpcUrl);
}

function decryptionProof(data: LocalJson, handle: string, cleartext: bigint): string {
  const domain = cast(
    [
      "call",
      data.fhevm.kmsVerifier,
      "eip712Domain()(bytes1,string,string,uint256,address,bytes32,uint256[])",
    ],
    data.rpcUrl,
  )
    .split("\n")
    .map((line) => line.trim().replaceAll('"', ""));
  const name = domain[1];
  const version = domain[2];
  const chainId = first(domain[3] ?? "");
  const verifyingContract = domain[4];
  if (
    name === undefined ||
    version === undefined ||
    chainId === "" ||
    verifyingContract === undefined
  ) {
    fail("could not read KMS EIP-712 domain");
  }

  const domainSeparator = keccak(
    abiEncode(
      "f(bytes32,bytes32,bytes32,uint256,address)",
      keccak("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
      keccak(name),
      keccak(version),
      chainId,
      verifyingContract,
    ),
  );
  const decryptedResult = padUint256(cleartext);
  const structHash = keccak(
    abiEncode(
      "f(bytes32,bytes32,bytes32,bytes32)",
      keccak(
        "PublicDecryptVerification(bytes32[] ctHandles,bytes decryptedResult,bytes extraData)",
      ),
      keccak(handle),
      keccak(decryptedResult),
      keccak("0x"),
    ),
  );
  const digest = keccak(`0x1901${strip0x(domainSeparator)}${strip0x(structHash)}`);
  const signature = first(
    cast(["wallet", "sign", "--no-hash", digest, "--private-key", mockKmsSignerPk]),
  );
  return `0x01${strip0x(signature)}`;
}

function finalizeBatch(data: LocalJson, batcher: string, batchId: bigint): void {
  const rpcUrl = data.rpcUrl;
  const requestId = readBytes32(
    rpcUrl,
    batcher,
    "unwrapRequestId(uint256)(bytes32)",
    String(batchId),
  );
  const fromToken = first(cast(["call", batcher, "fromToken()(address)"], rpcUrl));
  const handle = readBytes32(rpcUrl, fromToken, "unwrapAmount(bytes32)(bytes32)", requestId);
  const allowed = first(
    cast(["call", data.fhevm.acl, "isAllowedForDecryption(bytes32)(bool)", handle], rpcUrl),
  );
  if (allowed !== "true") {
    fail(`handle ${handle} is not publicly decryptable`);
  }

  const cleartext = readUint(rpcUrl, data.fhevm.executor, "plaintexts(bytes32)(uint256)", handle);
  const proof = decryptionProof(data, handle, cleartext);
  send(
    rpcUrl,
    batcher,
    "dispatchBatchCallback(uint256,uint64,bytes)",
    String(batchId),
    String(cleartext),
    proof,
  );
  const state = readUint(rpcUrl, batcher, "batchState(uint256)(uint8)", String(batchId));
  console.log(`finalized ${batcher} batch ${batchId} amount ${cleartext} state ${state}`);
}

function dispatchBatch(data: LocalJson, batcher: string, batchId: bigint): void {
  send(data.rpcUrl, batcher, "dispatchBatch()");
  console.log(`dispatched ${batcher} batch ${batchId}`);
}

function settleBatcher(data: LocalJson, batcher: string): void {
  const rpcUrl = data.rpcUrl;
  const paused = first(cast(["call", batcher, "paused()(bool)"], rpcUrl)) === "true";
  if (paused) {
    return;
  }

  const currentBatchId = readUint(rpcUrl, batcher, "currentBatchId()(uint256)");
  if (currentBatchId > 1n) {
    const previousId = currentBatchId - 1n;
    const previousState = readUint(
      rpcUrl,
      batcher,
      "batchState(uint256)(uint8)",
      String(previousId),
    );
    if (previousState === 1n) {
      finalizeBatch(data, batcher, previousId);
    }
  }

  const currentState = readUint(
    rpcUrl,
    batcher,
    "batchState(uint256)(uint8)",
    String(currentBatchId),
  );
  if (currentState !== 0n) {
    return;
  }

  const deposits = readBytes32(
    rpcUrl,
    batcher,
    "totalDeposits(uint256)(bytes32)",
    String(currentBatchId),
  );
  if (deposits === zeroHandle) {
    return;
  }

  const createdAt = readUint(
    rpcUrl,
    batcher,
    "batchCreatedAt(uint256)(uint256)",
    String(currentBatchId),
  );
  const minAge = readUint(
    rpcUrl,
    batcher,
    "batchMinBatchAge(uint256)(uint256)",
    String(currentBatchId),
  );
  const now = BigInt(first(cast(["block", "latest", "--field", "timestamp"], rpcUrl)));
  if (now < createdAt + minAge) {
    return;
  }

  if (currentBatchId > 1n) {
    const previousState = readUint(
      rpcUrl,
      batcher,
      "batchState(uint256)(uint8)",
      String(currentBatchId - 1n),
    );
    if (previousState === 1n) {
      return;
    }
  }

  dispatchBatch(data, batcher, currentBatchId);
  finalizeBatch(data, batcher, currentBatchId);
}

function settleOnce(data: LocalJson): void {
  for (const batcher of batchersOf(data)) {
    try {
      settleBatcher(data, batcher);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`settle ${batcher} failed: ${message}`);
    }
  }
}

async function main(): Promise<void> {
  const data = loadAddresses();
  settleOnce(data);
  if (once) {
    return;
  }

  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    settleOnce(data);
  }
}

await main();
