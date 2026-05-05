// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./SimpleOwned.sol";

/// @title SimpleTemplateFactory — deploys SimpleOwned contracts for callers
contract SimpleTemplateFactory {
    event ContractDeployed(
        address indexed deployer,
        address indexed instance,
        string label
    );

    function deploySimple(string calldata label) external returns (address instance) {
        SimpleOwned deployed = new SimpleOwned(msg.sender, label);
        instance = address(deployed);
        emit ContractDeployed(msg.sender, instance, label);
    }
}
