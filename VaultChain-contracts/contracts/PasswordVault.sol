// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract PasswordVault {
    address public vaultOwner;
    address public serverWallet; // Backend server wallet
    bool private isInactive = false;

    struct Password {
        string username;
        string encryptedPassword;
        string url;
        string email;
    }

    Password[] private passwords;

    constructor(address _owner) {
        vaultOwner = _owner;
        serverWallet = msg.sender; // Set factory (server) as authorized server
    }

    modifier onlyActive() {
        require(
            isInactive == false,
            "Vault is already deleted!! No Vault Found"
        );
        _;
    }

    modifier onlyOwner() {
        require(msg.sender == vaultOwner, "Not an authrized user");
        _;
    }

    modifier onlyOwnerOrServer() {
        require(
            msg.sender == vaultOwner || msg.sender == serverWallet,
            "Not authorized"
        );
        _;
    }

    event PasswordAdded(uint index);
    event PasswordUpdated(uint index);
    event PasswordDeleted(uint index);
    event VaultDestroyed(address contractAddress);

    function addPassword(
        string memory _username,
        string memory _encryptedPassword,
        string memory _url,
        string memory _email
    ) public onlyOwner onlyActive {
        passwords.push(Password(_username, _encryptedPassword, _url, _email));
        emit PasswordAdded(passwords.length - 1);
    }

    function updatePassword(
        uint _index,
        string memory _username,
        string memory _encryptedPassword,
        string memory _url,
        string memory _email
    ) public onlyOwner onlyActive {
        require(_index < passwords.length, "Invalid Index");
        passwords[_index] = Password(
            _username,
            _encryptedPassword,
            _url,
            _email
        );
        emit PasswordUpdated(_index);
    }

    function deletePassword(uint _index) public onlyOwner onlyActive {
        require(_index < passwords.length, "Invalid Index");
        for (uint i = _index; i < passwords.length - 1; i++) {
            passwords[i] = passwords[i + 1];
        }
        passwords.pop();
        emit PasswordDeleted(_index);
    }

    function getPassword(
        uint _index
    )
        public
        view
        onlyOwner
        onlyActive
        returns (string memory, string memory, string memory, string memory)
    {
        require(_index < passwords.length, "Invalid Index");
        Password memory password = passwords[_index];
        return (
            password.username,
            password.email,
            password.url,
            password.encryptedPassword
        );
    }

    function getAllPassword()
        public
        view
        onlyOwner
        onlyActive
        returns (string memory)
    {
        if(passwords.length == 0) {
            return "No Passwords Found";
        }

        string memory allPasswords;

        for(uint i = 0; i < passwords.length;i++) {
            Password memory p = passwords[i];
            allPasswords =  string(abi.encodePacked(
                allPasswords,
                p.username, "|",
                p.email, "|",
                p.url, "|",
                p.encryptedPassword
            ));

            if(i < passwords.length-1) {
                allPasswords = string(abi.encodePacked(allPasswords, ";"));
            }
        }

        return allPasswords;
    }

    // // Server-accessible functions (server can act on behalf of owner)
    // function getAllPasswordsForServer()
    //     public
    //     view
    //     onlyOwnerOrServer
    //     onlyActive
    //     returns (Password[] memory)
    // {
    //     // Return empty array instead of reverting for empty vault
    //     if (passwords.length == 0) {
    //         return new Password[](0);
    //     }
    //     return passwords;
    // }

    // function addPasswordForServer(
    //     string memory _username,
    //     string memory _encryptedPassword,
    //     string memory _url,
    //     string memory _email
    // ) public onlyOwnerOrServer onlyActive {
    //     passwords.push(Password(_username, _encryptedPassword, _url, _email));
    //     emit PasswordAdded(passwords.length - 1);
    // }

    function destroyVault() public onlyOwner {
        isInactive = true;
        delete passwords;

        emit VaultDestroyed(address(this));
    }
}
