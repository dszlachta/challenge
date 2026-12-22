// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {ERC1967Proxy} from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import {ConfidentialTokenWrappersRegistry} from "../vendor/registry/ConfidentialTokenWrappersRegistry.sol";
import {Addresses} from "./Addresses.sol";

contract DeployRegistry is Script {
    address private constant DEPLOYER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;

    function run() external {
        address usdc = Addresses.req("USDC");
        address vaultA = Addresses.req("VAULT_A");
        address vaultB = Addresses.req("VAULT_B");
        address cUsdc = Addresses.req("CUSDC");
        address cShareA = Addresses.req("CSHARE_A");
        address cShareB = Addresses.req("CSHARE_B");

        vm.startBroadcast();
        ConfidentialTokenWrappersRegistry impl = new ConfidentialTokenWrappersRegistry();
        ERC1967Proxy proxy = new ERC1967Proxy(
            address(impl), abi.encodeCall(ConfidentialTokenWrappersRegistry.initialize, (DEPLOYER))
        );
        ConfidentialTokenWrappersRegistry registry = ConfidentialTokenWrappersRegistry(address(proxy));
        registry.registerConfidentialToken(usdc, cUsdc);
        registry.registerConfidentialToken(vaultA, cShareA);
        registry.registerConfidentialToken(vaultB, cShareB);
        vm.stopBroadcast();

        Addresses.print("REGISTRY", address(proxy));
    }
}
