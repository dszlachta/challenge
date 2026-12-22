// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {console} from "forge-std/console.sol";
import {Vm} from "forge-std/Vm.sol";

library Addresses {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));

    function print(string memory name, address value) internal {
        console.log(string.concat(name, "=", vm.toString(value)));
    }

    function req(string memory name) internal view returns (address) {
        return vm.envAddress(name);
    }
}
