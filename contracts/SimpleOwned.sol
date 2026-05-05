// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title SimpleOwned — minimal user-owned instance deployed via factory
contract SimpleOwned {
    address public immutable owner;
    string public label;

    event Ping(address indexed caller, string message);

    constructor(address owner_, string memory label_) {
        owner = owner_;
        label = label_;
    }

    function setLabel(string calldata newLabel) external {
        require(msg.sender == owner, "not owner");
        label = newLabel;
    }

    function ping() external {
        emit Ping(msg.sender, "pong");
    }
}
