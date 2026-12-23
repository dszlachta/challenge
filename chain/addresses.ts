import { foundry, sepolia } from "@reown/appkit/networks";

// We use Anvil for local development
const anvil = { ...foundry, name: "Anvil" };

// Addresses per chain are hardcoded to make it easier to work with
// two chains in this demo app
export const chainAddresses = {
  [sepolia.id]: {
    usdc: "0x9b5Cd13b8eFbB58Dc25A05CF411D8056058aDFfF",
    cUsdc: "0x7c5BF43B851c1dff1a4feE8dB225b87f2C223639",
    router: "0xD5BBFF95F3401aeC3B111664F6b72EdAe73814e8",
    vaults: {
      alpha: {
        deposit: "0x5964855395836727Cf62E32d534B54Ccd855eB03",
        redeem: "0xd06F2a95A810F25745f9dCC1EBb8755877A81726",
        cShare: "0x9A4Ae4951A756B4742ba3a330911af6c1502eA70",
      },
      beta: {
        deposit: "0xF66Fc55060DF981449Fa746e8F58bD003370bE28",
        redeem: "0x9f3cF93246cBf333C6BE65fb7277724eC0c38543",
        cShare: "0x3f07Ef5A0C1E633DDfDC59b96218f8ED5b1d6f71",
      },
    },
  },
  [anvil.id]: {
    usdc: "0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0",
    cUsdc: "0x59b670e9fA9D0A427751Af201D676719a970857b",
    router: "0x9E545E3C0baAB3E08CdfD552C960A1050f373042",
    vaults: {
      alpha: {
        deposit: "0x67d269191c92Caf3cD7723F116c85e6E9bf55933",
        redeem: "0xE6E340D132b5f46d1e472DebcD681B2aBc16e57E",
        cShare: "0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1",
      },
      beta: {
        deposit: "0xc3e53F4d16Ae77Db1c982e75a937B9f60FE63690",
        redeem: "0x84eA74d481Ee0A5332c457a4d796187F6Ba67fEB",
        cShare: "0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44",
      },
    },
  },
} as const;

export type SupportedChainId = keyof typeof chainAddresses;

export function isSupportedChainId(chainId: number): chainId is SupportedChainId {
  return chainId in chainAddresses;
}
