// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title RitualGM — on-chain GM/GN ritual counter per wallet
contract RitualGM {
    mapping(address => uint256) public gmCount;
    mapping(address => uint256) public gnCount;

    event GMSent(address indexed user, uint256 newTotal, uint256 timestamp);
    event GNSent(address indexed user, uint256 newTotal, uint256 timestamp);

    function sendGM() external {
        gmCount[msg.sender] += 1;
        emit GMSent(msg.sender, gmCount[msg.sender], block.timestamp);
    }

    function sendGN() external {
        gnCount[msg.sender] += 1;
        emit GNSent(msg.sender, gnCount[msg.sender], block.timestamp);
    }
}
