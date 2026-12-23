// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";
import {MockERC4626} from "../src/mocks/MockERC4626.sol";
import {Addresses} from "./Addresses.sol";

contract DeployMocks is Script {
    address private constant DEPLOYER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;
    uint256 private constant SEED = 1_000_000_000;
    uint256 private constant WALLET_USDC = 5_000_000_000;

    function run() external {
        vm.startBroadcast();
        MockUSDC usdc = new MockUSDC();
        MockERC4626 vaultA = new MockERC4626(IERC20(address(usdc)), "Vault A", "vA");
        MockERC4626 vaultB = new MockERC4626(IERC20(address(usdc)), "Vault B", "vB");

        usdc.mint(DEPLOYER, SEED * 2 + WALLET_USDC);
        usdc.approve(address(vaultA), SEED);
        usdc.approve(address(vaultB), SEED);
        vaultA.deposit(SEED, DEPLOYER);
        vaultB.deposit(SEED, DEPLOYER);
        vm.stopBroadcast();

        Addresses.print("USDC", address(usdc));
        Addresses.print("VAULT_A", address(vaultA));
        Addresses.print("VAULT_B", address(vaultB));
    }
}
