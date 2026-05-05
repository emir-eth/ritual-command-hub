// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title RitualWen — on-chain Wen / gRitual counters (per wallet + global totals)
contract RitualWen {
    mapping(address => uint256) public wenCount;
    mapping(address => uint256) public gRitualCount;

    uint256 public totalWen;
    uint256 public totalGRitual;

    event WenSent(address indexed user, uint256 userCount, uint256 totalCount, uint256 timestamp);
    event GRitualSent(address indexed user, uint256 userCount, uint256 totalCount, uint256 timestamp);

    function sendWen() external {
        wenCount[msg.sender] += 1;
        totalWen += 1;
        emit WenSent(msg.sender, wenCount[msg.sender], totalWen, block.timestamp);
    }

    function sendGRitual() external {
        gRitualCount[msg.sender] += 1;
        totalGRitual += 1;
        emit GRitualSent(msg.sender, gRitualCount[msg.sender], totalGRitual, block.timestamp);
    }
}
