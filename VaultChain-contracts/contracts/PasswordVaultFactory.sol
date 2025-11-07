// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./PasswordVault.sol";

contract PasswordVaultFactory {
    mapping(address => PasswordVault) public userVaults;
    address public serverWallet; // Backend server wallet that can create vaults

    event VaultCreated(address indexed user, address vaultAddress);

    constructor() {
        serverWallet = msg.sender; // Set deployer as server wallet
    }


    function createVault() public {
        address user = msg.sender;
        require(
            address(userVaults[user]) == address(0),
            "Vault already exists"
        );

        PasswordVault vault = new PasswordVault(user);
        userVaults[user] = vault;
        emit VaultCreated(user, address(vault));
    }

    function getVault(address _user) public view returns (address) {
        return address(userVaults[_user]);
    }

    function destroyMyVault() public {
        address user = msg.sender;
        PasswordVault vault = userVaults[user];
        require(address(vault) != address(0), "Vault not found");

        vault.destroyVault();

        delete userVaults[user];
    }
}
