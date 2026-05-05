// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title RitualAIActionLog — append-only on-chain log for AI console actions (no LLM here)
contract RitualAIActionLog {
    struct AIAction {
        address user;
        string actionType;
        string prompt;
        string result;
        uint256 timestamp;
    }

    AIAction[] private _actions;

    event AIActionLogged(
        address indexed user,
        string actionType,
        string prompt,
        string result,
        uint256 timestamp
    );

    function logAIAction(string calldata actionType, string calldata prompt, string calldata result) external {
        _actions.push(
            AIAction({
                user: msg.sender,
                actionType: actionType,
                prompt: prompt,
                result: result,
                timestamp: block.timestamp
            })
        );
        emit AIActionLogged(msg.sender, actionType, prompt, result, block.timestamp);
    }

    function actionCount() external view returns (uint256) {
        return _actions.length;
    }

    function getActionsSlice(uint256 offset, uint256 limit) external view returns (AIAction[] memory out) {
        uint256 n = _actions.length;
        if (offset >= n || limit == 0) {
            return new AIAction[](0);
        }
        uint256 end = offset + limit;
        if (end > n) {
            end = n;
        }
        uint256 len = end - offset;
        out = new AIAction[](len);
        for (uint256 i = 0; i < len; i++) {
            out[i] = _actions[offset + i];
        }
    }
}
