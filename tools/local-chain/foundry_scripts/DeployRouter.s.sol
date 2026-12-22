// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {ITokenWrapperRegistry} from "../vendor/vault/interfaces/ITokenWrapperRegistry.sol";
import {VaultBatcherConfidentialRouter} from "../vendor/vault/VaultBatcherConfidentialRouter.sol";
import {Addresses} from "./Addresses.sol";

contract DeployRouter is Script {
    function run() external {
        address registry = Addresses.req("REGISTRY");

        vm.startBroadcast();
        VaultBatcherConfidentialRouter router = new VaultBatcherConfidentialRouter(ITokenWrapperRegistry(registry));
        vm.stopBroadcast();

        Addresses.print("ROUTER", address(router));
    }
}
