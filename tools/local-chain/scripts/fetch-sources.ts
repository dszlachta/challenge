import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pins = JSON.parse(readFileSync(join(root, "pins.json"), "utf8"));

const required = [
  "vendor/vault/DepositVaultBatcherConfidential.sol",
  "vendor/vault/RedeemVaultBatcherConfidential.sol",
  "vendor/vault/VaultBatcherConfidential.sol",
  "vendor/vault/VaultBatcherConfidentialRouter.sol",
  "vendor/vault/interfaces/IVaultBatcherConfidential.sol",
  "vendor/vault/interfaces/IVaultBatcherConfidentialRouter.sol",
  "vendor/vault/interfaces/ITokenWrapperRegistry.sol",
  "vendor/wrapper/ConfidentialWrapper.sol",
  "vendor/wrapper/extensions/ERC7984ERC20WrapperUpgradeable.sol",
  "vendor/wrapper/token/ERC7984Upgradeable.sol",
  "vendor/wrapper/fhevm/ZamaConfig.sol",
  "vendor/wrapper/fhevm/ZamaMultiChainConfigUpgradeable.sol",
  "vendor/registry/ConfidentialTokenWrappersRegistry.sol",
  ".forge-fhevm/deploy-local.sh",
  "dependencies/@fhevm-solidity-0.13.0/lib/FHE.sol",
  "dependencies/@openzeppelin-contracts-5.1.0/token/ERC20/ERC20.sol",
  "dependencies/@openzeppelin-contracts-upgradeable-5.1.0/access/Ownable2StepUpgradeable.sol",
  "dependencies/@openzeppelin-confidential-contracts-0.5.3/contracts/interfaces/IERC7984.sol",
  "dependencies/@encrypted-types-0.0.4/EncryptedTypes.sol",
  "dependencies/forge-std-1.14.0/src/Script.sol",
];

function run(command: string, args: string[], cwd = root): void {
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status}`);
  }
}

function cloneAt(repo: string, sha: string, dest: string): void {
  rmSync(dest, { recursive: true, force: true });
  run("git", ["clone", "--filter=blob:none", repo, dest]);
  run("git", ["checkout", sha], dest);
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function writeVaultSources(payload: {
  sources?: Record<string, { content?: string } | string>;
}): void {
  const sources = payload.sources ?? {};
  for (const [path, meta] of Object.entries(sources)) {
    if (!path.startsWith("src/")) continue;
    const relative = path.slice("src/".length);
    const dest = join(root, "vendor/vault", relative);
    mkdirSync(dirname(dest), { recursive: true });
    const content = typeof meta === "string" ? meta : meta.content;
    if (!content) throw new Error(`missing source content for ${path}`);
    writeFileSync(dest, content);
  }
}

async function main(): Promise<void> {
  cloneAt(pins.forgeFhevm.repo, pins.forgeFhevm.sha, join(root, ".forge-fhevm"));

  const protocolDir = join(root, ".protocol-apps");
  rmSync(protocolDir, { recursive: true, force: true });
  run("git", ["clone", "--filter=blob:none", "--sparse", pins.protocolApps.repo, protocolDir]);
  run(
    "git",
    ["sparse-checkout", "set", "contracts/wrapper/src/wrapper", "contracts/registry/src/registry"],
    protocolDir,
  );
  run("git", ["checkout", pins.protocolApps.sha], protocolDir);

  rmSync(join(root, "vendor"), { recursive: true, force: true });
  mkdirSync(join(root, "vendor/wrapper"), { recursive: true });
  mkdirSync(join(root, "vendor/registry"), { recursive: true });
  cpSync(join(protocolDir, "contracts/wrapper/src/wrapper"), join(root, "vendor/wrapper"), {
    recursive: true,
  });
  cpSync(
    join(protocolDir, "contracts/registry/src/registry/ConfidentialTokenWrappersRegistry.sol"),
    join(root, "vendor/registry/ConfidentialTokenWrappersRegistry.sol"),
  );
  rmSync(protocolDir, { recursive: true, force: true });

  mkdirSync(join(root, "vendor/vault"), { recursive: true });
  for (const url of Object.values(pins.sourcify) as string[]) {
    writeVaultSources(
      (await fetchJson(url)) as { sources?: Record<string, { content?: string } | string> },
    );
  }

  run("forge", ["soldeer", "install"]);

  const missing = required.filter((path) => !existsSync(join(root, path)));
  if (missing.length > 0) {
    throw new Error(`missing required files:\n${missing.join("\n")}`);
  }
}

await main();
