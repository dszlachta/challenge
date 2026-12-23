import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Vault = {
  id: string;
  vault: string;
  cShare: string;
  depositBatcher: string;
  redeemBatcher: string;
};

type LocalJson = {
  chainId: number;
  rpcUrl: string;
  deployer: string;
  fhevm: { acl: string; executor: string; kmsVerifier: string; inputVerifier: string };
  usdc: string;
  cUsdc: string;
  registry: string;
  router: string;
  vaults: Vault[];
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const addressFile = join(root, "deployments/local.json");
const rpcUrl = "http://127.0.0.1:8545";
const privateKey = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const account1 = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
const IERC7984 = "0x4958f2a4";

function fail(message: string): never {
  throw new Error(message);
}

function cast(args: string[], withRpc = true): string {
  const full = withRpc ? [...args, "--rpc-url", rpcUrl] : args;
  const result = spawnSync("docker", ["compose", "exec", "-T", "local-chain", "cast", ...full], {
    cwd: root,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    fail(`cast ${args.join(" ")} failed: ${(result.stderr || result.stdout).trim()}`);
  }
  return result.stdout.trim();
}

function first(value: string): string {
  return value.split(/\s+/)[0] ?? "";
}

function addr(value: string): string {
  return first(value).toLowerCase();
}

function uint(value: string): bigint {
  return BigInt(first(value));
}

function check(name: string, ok: boolean, detail = ""): void {
  if (!ok) fail(`${name}${detail ? `: ${detail}` : ""}`);
  console.log(`ok  ${name}`);
}

async function rpc(method: string, params: unknown[] = []): Promise<string> {
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!response.ok) fail(`RPC ${method} HTTP ${response.status}`);
  const body = (await response.json()) as { result?: string; error?: { message?: string } };
  if (body.error) fail(`RPC ${method}: ${body.error.message ?? "error"}`);
  return body.result ?? "";
}

function call(to: string, sig: string, ...args: string[]): string {
  return cast(["call", to, sig, ...args]);
}

function send(to: string, sig: string, ...args: string[]): void {
  cast(["send", to, sig, ...args, "--private-key", privateKey]);
}

function selector(sig: string): number {
  return Number.parseInt(cast(["sig", sig], false), 16);
}

function wrapperInterfaceId(): string {
  const selectors = [
    "wrap(address,uint256)",
    "unwrap(address,address,bytes32,bytes)",
    "underlying()",
    "finalizeUnwrap(bytes32,uint64,bytes)",
    "rate()",
    "unwrapAmount(bytes32)",
  ].map(selector);
  const id = selectors.reduce((xor, value) => xor ^ value, 0);
  return `0x${id.toString(16).padStart(8, "0")}`;
}

function loadAddresses(): LocalJson {
  if (!existsSync(addressFile)) fail(`missing ${addressFile}; run pnpm local:up first`);
  return JSON.parse(readFileSync(addressFile, "utf8")) as LocalJson;
}

function requireShape(data: LocalJson): void {
  check("local.json chainId", data.chainId === 31337, String(data.chainId));
  check("local.json rpcUrl", data.rpcUrl === rpcUrl, data.rpcUrl);
  check("local.json deployer", Boolean(data.deployer));
  check(
    "local.json fhevm",
    Boolean(
      data.fhevm?.acl && data.fhevm.executor && data.fhevm.kmsVerifier && data.fhevm.inputVerifier,
    ),
  );
  check("local.json tokens", Boolean(data.usdc && data.cUsdc && data.registry && data.router));
  check("local.json two vaults", data.vaults?.length === 2, String(data.vaults?.length));
}

async function requireCode(label: string, address: string): Promise<void> {
  const code = await rpc("eth_getCode", [address, "latest"]);
  check(`${label} has code`, code !== "0x" && code !== "0x0", address);
}

async function main(): Promise<void> {
  const data = loadAddresses();
  requireShape(data);

  const chainId = await rpc("eth_chainId");
  check("RPC chain id 31337", chainId === "0x7a69", chainId);

  await requireCode("ACL", data.fhevm.acl);
  await requireCode("executor", data.fhevm.executor);
  await requireCode("KMS verifier", data.fhevm.kmsVerifier);
  await requireCode("input verifier", data.fhevm.inputVerifier);
  await requireCode("usdc", data.usdc);
  await requireCode("cUsdc", data.cUsdc);
  await requireCode("registry", data.registry);
  await requireCode("router", data.router);
  for (const vault of data.vaults) {
    await requireCode(`${vault.id} vault`, vault.vault);
    await requireCode(`${vault.id} cShare`, vault.cShare);
    await requireCode(`${vault.id} deposit batcher`, vault.depositBatcher);
    await requireCode(`${vault.id} redeem batcher`, vault.redeemBatcher);
  }

  check("USDC decimals", uint(call(data.usdc, "decimals()(uint8)")) === 6n);
  check(
    "deployer USDC balance",
    uint(call(data.usdc, "balanceOf(address)(uint256)", data.deployer)) === 5_000_000_000n,
  );

  const wrappers = [
    { name: "cUSDC", address: data.cUsdc, underlying: data.usdc },
    { name: "cShareA", address: data.vaults[0].cShare, underlying: data.vaults[0].vault },
    { name: "cShareB", address: data.vaults[1].cShare, underlying: data.vaults[1].vault },
  ];
  const erc7984Wrapper = wrapperInterfaceId();
  for (const wrapper of wrappers) {
    check(`${wrapper.name} rate`, uint(call(wrapper.address, "rate()(uint256)")) === 1n);
    check(`${wrapper.name} decimals`, uint(call(wrapper.address, "decimals()(uint8)")) === 6n);
    check(
      `${wrapper.name} underlying`,
      addr(call(wrapper.address, "underlying()(address)")) === wrapper.underlying.toLowerCase(),
    );
    check(
      `${wrapper.name} IERC7984`,
      first(call(wrapper.address, "supportsInterface(bytes4)(bool)", IERC7984)).toLowerCase() ===
        "true",
    );
    check(
      `${wrapper.name} IERC7984ERC20Wrapper`,
      first(
        call(wrapper.address, "supportsInterface(bytes4)(bool)", erc7984Wrapper),
      ).toLowerCase() === "true",
    );
    check(
      `${wrapper.name} registry valid`,
      first(
        call(data.registry, "isConfidentialTokenValid(address)(bool)", wrapper.address),
      ).toLowerCase() === "true",
    );
  }

  check(
    "router registry",
    addr(call(data.router, "tokenWrapperRegistry()(address)")) === data.registry.toLowerCase(),
  );

  for (const vault of data.vaults) {
    check(
      `${vault.id} asset`,
      addr(call(vault.vault, "asset()(address)")) === data.usdc.toLowerCase(),
    );
    check(`${vault.id} seeded`, uint(call(vault.vault, "totalSupply()(uint256)")) > 0n);

    check(
      `${vault.id} deposit fromToken`,
      addr(call(vault.depositBatcher, "fromToken()(address)")) === data.cUsdc.toLowerCase(),
    );
    check(
      `${vault.id} deposit toToken`,
      addr(call(vault.depositBatcher, "toToken()(address)")) === vault.cShare.toLowerCase(),
    );
    check(
      `${vault.id} deposit vault`,
      addr(call(vault.depositBatcher, "vault()(address)")) === vault.vault.toLowerCase(),
    );
    check(
      `${vault.id} deposit minBatchAge`,
      uint(call(vault.depositBatcher, "minBatchAge()(uint256)")) === 0n,
    );
    check(
      `${vault.id} deposit callbackDeadline`,
      uint(call(vault.depositBatcher, "callbackDeadline()(uint256)")) === 3600n,
    );
    check(
      `${vault.id} deposit maxSlippageBps`,
      uint(call(vault.depositBatcher, "maxSlippageBps()(uint16)")) === 0n,
    );

    check(
      `${vault.id} redeem fromToken`,
      addr(call(vault.redeemBatcher, "fromToken()(address)")) === vault.cShare.toLowerCase(),
    );
    check(
      `${vault.id} redeem toToken`,
      addr(call(vault.redeemBatcher, "toToken()(address)")) === data.cUsdc.toLowerCase(),
    );
    check(
      `${vault.id} redeem vault`,
      addr(call(vault.redeemBatcher, "vault()(address)")) === vault.vault.toLowerCase(),
    );
    check(
      `${vault.id} redeem minBatchAge`,
      uint(call(vault.redeemBatcher, "minBatchAge()(uint256)")) === 0n,
    );
    check(
      `${vault.id} redeem callbackDeadline`,
      uint(call(vault.redeemBatcher, "callbackDeadline()(uint256)")) === 3600n,
    );
  }

  const mintAmount = 5_000_000n;
  send(data.usdc, "mint(address,uint256)", data.deployer, mintAmount.toString());
  const beforeTransfer = uint(call(data.usdc, "balanceOf(address)(uint256)", account1));
  send(data.usdc, "transfer(address,uint256)", account1, "1000000");
  check(
    "USDC transfer",
    uint(call(data.usdc, "balanceOf(address)(uint256)", account1)) === beforeTransfer + 1_000_000n,
  );

  const vaultA = data.vaults[0].vault;
  const depositAmount = 1_000_000n;
  send(data.usdc, "approve(address,uint256)", vaultA, depositAmount.toString());
  send(vaultA, "deposit(uint256,address)", depositAmount.toString(), data.deployer);
  const shares = uint(call(vaultA, "balanceOf(address)(uint256)", data.deployer));
  check("vault A deposit minted shares", shares > 0n, shares.toString());
  const usdcBeforeRedeem = uint(call(data.usdc, "balanceOf(address)(uint256)", data.deployer));
  send(vaultA, "redeem(uint256,address,address)", shares.toString(), data.deployer, data.deployer);
  check(
    "vault A redeem returns USDC",
    uint(call(data.usdc, "balanceOf(address)(uint256)", data.deployer)) > usdcBeforeRedeem,
  );

  const wrapAmount = 1_000_000n;
  send(data.usdc, "mint(address,uint256)", data.deployer, wrapAmount.toString());
  const wrapperUsdcBefore = uint(call(data.usdc, "balanceOf(address)(uint256)", data.cUsdc));
  send(data.usdc, "approve(address,uint256)", data.cUsdc, wrapAmount.toString());
  send(data.cUsdc, "wrap(address,uint256)", data.deployer, wrapAmount.toString());
  check(
    "cUSDC wrap pulls USDC",
    uint(call(data.usdc, "balanceOf(address)(uint256)", data.cUsdc)) ===
      wrapperUsdcBefore + wrapAmount,
  );
  const supplyHandle = first(call(data.cUsdc, "confidentialTotalSupply()(bytes32)"));
  check(
    "cUSDC confidentialTotalSupply handle",
    supplyHandle !== "0x" + "0".repeat(64),
    supplyHandle,
  );

  console.log("smoke checks passed");
}

await main();
