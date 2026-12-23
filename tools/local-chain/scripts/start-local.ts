import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeAddresses, type LocalAddresses } from "./write-addresses.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rpcUrl = "http://127.0.0.1:8545";
const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const fhevm = {
  acl: "0x50157CFfD6bBFA2DECe204a89ec419c23ef5755D",
  executor: "0xe3a9105a3a932253A70F126eb1E3b589C643dD24",
  kmsVerifier: "0x901F8942346f7AB3a01F6D7613119Bca447Bb030",
};

function run(
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
  cwd = root,
): string {
  const result = spawnSync(command, args, { cwd, env, encoding: "utf8" });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status}`);
  }
  return `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
}

function parsePrinted(output: string): Record<string, string> {
  const found: Record<string, string> = {};
  for (const line of output.split(/\r?\n/)) {
    const match = line.trim().match(/^([A-Z0-9_]+)=(0x[a-fA-F0-9]{40})$/);
    if (match) found[match[1]] = match[2];
  }
  return found;
}

function requireKeys(printed: Record<string, string>, keys: string[]): void {
  const missing = keys.filter((key) => !printed[key]);
  if (missing.length > 0) throw new Error(`missing printed addresses: ${missing.join(", ")}`);
}

async function waitForChain(): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    const result = spawnSync("cast", ["chain-id", "--rpc-url", rpcUrl], { encoding: "utf8" });
    if (result.status === 0 && result.stdout.trim() === "31337") return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("anvil did not become ready");
}

function requireCode(label: string, address: string): void {
  const result = spawnSync("cast", ["code", address, "--rpc-url", rpcUrl], { encoding: "utf8" });
  const code = (result.stdout ?? "").trim();
  if (result.status !== 0 || code === "0x" || code === "0x0" || code.length <= 2) {
    throw new Error(`no code at ${label} ${address}`);
  }
}

function forgeScript(script: string, env: NodeJS.ProcessEnv): Record<string, string> {
  const output = run(
    "forge",
    [
      "script",
      script,
      "--rpc-url",
      rpcUrl,
      "--broadcast",
      "--private-key",
      privateKey,
      "--non-interactive",
    ],
    { ...process.env, ...env },
  );
  return parsePrinted(output);
}

function need(printed: Record<string, string>, key: string): string {
  const value = printed[key];
  if (!value) throw new Error(`missing ${key}`);
  return value;
}

async function main(): Promise<void> {
  const addressFile = join(root, "deployments/local.json");
  rmSync(addressFile, { force: true });

  // Inherit stdio so Anvil logs cannot fill a pipe while forge script runs synchronously.
  const anvil: ChildProcess = spawn(
    "anvil",
    ["--host", "0.0.0.0", "--port", "8545", "--chain-id", "31337"],
    { stdio: "inherit" },
  );
  let settler: ChildProcess | undefined;

  const shutdown = () => {
    if (settler !== undefined && !settler.killed) settler.kill("SIGTERM");
    if (!anvil.killed) anvil.kill("SIGTERM");
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);

  try {
    await waitForChain();
    run(
      "./deploy-local.sh",
      ["--skip-build", "--rpc-url", rpcUrl],
      process.env,
      join(root, ".forge-fhevm"),
    );
    requireCode("ACL", fhevm.acl);
    requireCode("FHEVMExecutor", fhevm.executor);
    requireCode("KMSVerifier", fhevm.kmsVerifier);

    const mocks = forgeScript("foundry_scripts/DeployMocks.s.sol:DeployMocks", {});
    requireKeys(mocks, ["USDC", "VAULT_A", "VAULT_B"]);

    const wrappers = forgeScript("foundry_scripts/DeployWrappers.s.sol:DeployWrappers", {
      USDC: mocks.USDC,
      VAULT_A: mocks.VAULT_A,
      VAULT_B: mocks.VAULT_B,
    });
    requireKeys(wrappers, ["CUSDC", "CSHARE_A", "CSHARE_B"]);

    const registry = forgeScript("foundry_scripts/DeployRegistry.s.sol:DeployRegistry", {
      USDC: mocks.USDC,
      VAULT_A: mocks.VAULT_A,
      VAULT_B: mocks.VAULT_B,
      CUSDC: wrappers.CUSDC,
      CSHARE_A: wrappers.CSHARE_A,
      CSHARE_B: wrappers.CSHARE_B,
    });
    requireKeys(registry, ["REGISTRY"]);

    const batchers = forgeScript("foundry_scripts/DeployBatchers.s.sol:DeployBatchers", {
      VAULT_A: mocks.VAULT_A,
      VAULT_B: mocks.VAULT_B,
      CUSDC: wrappers.CUSDC,
      CSHARE_A: wrappers.CSHARE_A,
      CSHARE_B: wrappers.CSHARE_B,
    });
    requireKeys(batchers, [
      "DEPOSIT_BATCHER_A",
      "REDEEM_BATCHER_A",
      "DEPOSIT_BATCHER_B",
      "REDEEM_BATCHER_B",
    ]);

    const router = forgeScript("foundry_scripts/DeployRouter.s.sol:DeployRouter", {
      REGISTRY: registry.REGISTRY,
    });
    requireKeys(router, ["ROUTER"]);

    const addresses: LocalAddresses = {
      usdc: need(mocks, "USDC"),
      vaultA: need(mocks, "VAULT_A"),
      vaultB: need(mocks, "VAULT_B"),
      cUsdc: need(wrappers, "CUSDC"),
      cShareA: need(wrappers, "CSHARE_A"),
      cShareB: need(wrappers, "CSHARE_B"),
      registry: need(registry, "REGISTRY"),
      depositBatcherA: need(batchers, "DEPOSIT_BATCHER_A"),
      redeemBatcherA: need(batchers, "REDEEM_BATCHER_A"),
      depositBatcherB: need(batchers, "DEPOSIT_BATCHER_B"),
      redeemBatcherB: need(batchers, "REDEEM_BATCHER_B"),
      router: need(router, "ROUTER"),
    };
    writeAddresses(addresses);
    if (!existsSync(addressFile)) throw new Error("failed to write deployments/local.json");

    settler = spawn("node", ["scripts/settle-batches.ts"], { cwd: root, stdio: "inherit" });
    settler.on("exit", (code, signal) => {
      if (code !== 0 && code !== null) {
        process.stderr.write(`settle-batches exited with ${code ?? signal}\n`);
      }
    });
  } catch (error) {
    shutdown();
    throw error;
  }

  const exitCode: number = await new Promise((resolve) => {
    anvil.on("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
  process.exit(exitCode);
}

await main();
