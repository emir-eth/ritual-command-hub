// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title RitualGuestbook — public on-chain messages
contract RitualGuestbook {
    uint256 public constant MAX_MESSAGE_BYTES = 500;

    struct Message {
        address author;
        string text;
        uint256 timestamp;
    }

    Message[] private _messages;

    event MessageWritten(
        address indexed author,
        uint256 indexed index,
        string text,
        uint256 timestamp
    );

    function messageCount() external view returns (uint256) {
        return _messages.length;
    }

    function getMessage(uint256 index) external view returns (Message memory) {
        require(index < _messages.length, "out of range");
        return _messages[index];
    }

    /// @notice Returns up to `limit` messages ending at `endIndex` (exclusive). `endIndex` 0 means "latest".
    function getMessagesSlice(uint256 endIndex, uint256 limit)
        external
        view
        returns (Message[] memory out)
    {
        uint256 n = _messages.length;
        if (n == 0 || limit == 0) {
            return new Message[](0);
        }
        uint256 end = endIndex == 0 ? n : endIndex;
        require(end <= n, "end out of range");
        uint256 start = end > limit ? end - limit : 0;
        uint256 len = end - start;
        out = new Message[](len);
        for (uint256 i = 0; i < len; i++) {
            out[i] = _messages[start + i];
        }
    }

    function writeMessage(string calldata text) external {
        uint256 len = bytes(text).length;
        require(len > 0 && len <= MAX_MESSAGE_BYTES, "invalid message length");
        _messages.push(Message({author: msg.sender, text: text, timestamp: block.timestamp}));
        uint256 idx = _messages.length - 1;
        emit MessageWritten(msg.sender, idx, text, block.timestamp);
    }
}
