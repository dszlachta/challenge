// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {IERC4626} from "@openzeppelin/contracts/interfaces/IERC4626.sol";
import {IERC7984ERC20Wrapper} from "@openzeppelin/confidential-contracts/interfaces/IERC7984ERC20Wrapper.sol";
import {DepositVaultBatcherConfidential} from "../vendor/vault/DepositVaultBatcherConfidential.sol";
import {RedeemVaultBatcherConfidential} from "../vendor/vault/RedeemVaultBatcherConfidential.sol";
import {Addresses} from "./Addresses.sol";

contract DeployBatchers is Script {
    address private constant DEPLOYER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;

    function run() external {
        IERC7984ERC20Wrapper cUsdc = IERC7984ERC20Wrapper(Addresses.req("CUSDC"));
        _deployVault("A", Addresses.req("VAULT_A"), IERC7984ERC20Wrapper(Addresses.req("CSHARE_A")), cUsdc);
        _deployVault("B", Addresses.req("VAULT_B"), IERC7984ERC20Wrapper(Addresses.req("CSHARE_B")), cUsdc);
    }

    function _deployVault(string memory suffix, address vault, IERC7984ERC20Wrapper cShare, IERC7984ERC20Wrapper cUsdc)
        private
    {
        vm.startBroadcast();
        DepositVaultBatcherConfidential depositBatcher = new DepositVaultBatcherConfidential(
            cUsdc, cShare, IERC4626(vault), DEPLOYER, 0, 1 hours, 0
        );
        RedeemVaultBatcherConfidential redeemBatcher =
            new RedeemVaultBatcherConfidential(cShare, cUsdc, IERC4626(vault), DEPLOYER, 0, 1 hours);
        vm.stopBroadcast();

        Addresses.print(string.concat("DEPOSIT_BATCHER_", suffix), address(depositBatcher));
        Addresses.print(string.concat("REDEEM_BATCHER_", suffix), address(redeemBatcher));
    }
}
