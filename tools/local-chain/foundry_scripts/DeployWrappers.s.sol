// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/interfaces/IERC20.sol";
import {ERC1967Proxy} from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import {ConfidentialWrapper} from "../vendor/wrapper/ConfidentialWrapper.sol";
import {Addresses} from "./Addresses.sol";

contract DeployWrappers is Script {
    address private constant DEPLOYER = 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266;

    function run() external {
        address usdc = Addresses.req("USDC");
        address vaultA = Addresses.req("VAULT_A");
        address vaultB = Addresses.req("VAULT_B");

        vm.startBroadcast();
        ConfidentialWrapper impl = new ConfidentialWrapper();
        address cUsdc = _proxy(address(impl), "Confidential USDC", "cUSDC", usdc);
        address cShareA = _proxy(address(impl), "Confidential Vault A", "cShareA", vaultA);
        address cShareB = _proxy(address(impl), "Confidential Vault B", "cShareB", vaultB);
        vm.stopBroadcast();

        Addresses.print("WRAPPER_IMPL", address(impl));
        Addresses.print("CUSDC", cUsdc);
        Addresses.print("CSHARE_A", cShareA);
        Addresses.print("CSHARE_B", cShareB);
    }

    function _proxy(address impl, string memory name, string memory symbol, address underlying)
        private
        returns (address)
    {
        bytes memory init = abi.encodeCall(
            ConfidentialWrapper.initialize,
            (name, symbol, "", IERC20(underlying), DEPLOYER, new address[](0), bytes4(0), new address[](0), address(0))
        );
        return address(new ERC1967Proxy(impl, init));
    }
}
