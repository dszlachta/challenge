import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rpcUrl = "http://127.0.0.1:8545";
const addressFile = join(root, "deployments/local.json");
const start = process.argv.includes("--start");

function compose(args: string[]): void {
  const result = spawnSync("docker", ["compose", ...args], { cwd: root, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`docker compose ${args.join(" ")} failed with status ${result.status}`);
  }
}

async function rpcReady(): Promise<boolean> {
  try {
    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
    });
    if (!response.ok) return false;
    const body = (await response.json()) as { result?: string };
    return body.result === "0x7a69";
  } catch {
    return false;
  }
}

function containerRunning(): boolean {
  const result = spawnSync("docker", ["compose", "ps", "--status", "running", "-q"], {
    cwd: root,
    encoding: "utf8",
  });
  return result.status === 0 && result.stdout.trim().length > 0;
}

function settlerRunning(): boolean {
  const result = spawnSync("docker", ["compose", "exec", "-T", "local-chain", "ps", "aux"], {
    cwd: root,
    encoding: "utf8",
  });
  return result.status === 0 && result.stdout.includes("scripts/settle-batches.ts");
}

async function waitUntilReady(): Promise<void> {
  const deadline = Date.now() + 300_000;
  while (Date.now() < deadline) {
    if ((await rpcReady()) && existsSync(addressFile) && settlerRunning()) {
      console.log(`RPC ${rpcUrl}`);
      console.log(`addresses ${addressFile}`);
      return;
    }
    if (!containerRunning()) {
      spawnSync("docker", ["compose", "logs", "--no-color"], { cwd: root, stdio: "inherit" });
      throw new Error("local-chain container exited before becoming ready");
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`timed out waiting for RPC ${rpcUrl} and ${addressFile}`);
}

if (start) compose(["up", "--build", "-d"]);
await waitUntilReady();
