// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title GmGnBot
 * @dev Simple contract for storing GM/GN messages on Base
 */
contract GmGnBot {
    struct Message {
        address sender;
        string messageType; // "GM" or "GN"
        uint256 timestamp;
    }

    // Array of all messages
    Message[] public messages;

    // Mapping to track user stats
    mapping(address => uint256) public gmCount;
    mapping(address => uint256) public gnCount;

    // Events
    event MessageSent(address indexed sender, string messageType, uint256 timestamp);

    /**
     * @dev Send a GM message
     */
    function sendGM() external {
        messages.push(Message({
            sender: msg.sender,
            messageType: "GM",
            timestamp: block.timestamp
        }));

        gmCount[msg.sender]++;

        emit MessageSent(msg.sender, "GM", block.timestamp);
    }

    /**
     * @dev Send a GN message
     */
    function sendGN() external {
        messages.push(Message({
            sender: msg.sender,
            messageType: "GN",
            timestamp: block.timestamp
        }));

        gnCount[msg.sender]++;

        emit MessageSent(msg.sender, "GN", block.timestamp);
    }

    /**
     * @dev Get total number of messages
     */
    function getTotalMessages() external view returns (uint256) {
        return messages.length;
    }

    /**
     * @dev Get recent messages (last n messages)
     */
    function getRecentMessages(uint256 count) external view returns (Message[] memory) {
        uint256 total = messages.length;
        if (total == 0) {
            return new Message[](0);
        }

        uint256 returnCount = count > total ? total : count;
        Message[] memory recentMessages = new Message[](returnCount);

        for (uint256 i = 0; i < returnCount; i++) {
            recentMessages[i] = messages[total - 1 - i];
        }

        return recentMessages;
    }

    /**
     * @dev Get user stats
     */
    function getUserStats(address user) external view returns (uint256 gms, uint256 gns) {
        return (gmCount[user], gnCount[user]);
    }

    /**
     * @dev Get total GM and GN counts across all users
     */
    function getTotalStats() external view returns (uint256 totalGMs, uint256 totalGNs) {
        uint256 gms = 0;
        uint256 gns = 0;

        for (uint256 i = 0; i < messages.length; i++) {
            if (keccak256(bytes(messages[i].messageType)) == keccak256(bytes("GM"))) {
                gms++;
            } else {
                gns++;
            }
        }

        return (gms, gns);
    }
}
