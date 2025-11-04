// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title SecureShare
 * @dev Blockchain-based secure file sharing platform with RBAC and searchable encryption
 */
contract SecureShare {

    // User Roles
    enum Role { None, Administrator, Uploader, Viewer }

    // File metadata structure
    struct FileMetadata {
        string fileName;
        string fileHash;        // SHA-256 hash of file content
        string keywordHash;     // SHA-256 hash of keywords for searchable encryption
        string ipfsCID;         // IPFS Content Identifier
        address uploader;
        uint256 timestamp;
        bool exists;
    }

    // Encrypted key storage for file (RSA encrypted AES keys per user)
    struct EncryptedFileKey {
        string encryptedKey;    // RSA-encrypted AES key
        string encryptedIV;     // RSA-encrypted IV
        bool exists;
    }

    // User structure
    struct User {
        address userAddress;
        Role role;
        bool isRegistered;
        uint256 registeredAt;
    }

    // State variables
    address public admin;
    uint256 public fileCount;
    uint256 public userCount;

    // Mappings
    mapping(address => User) public users;
    mapping(string => FileMetadata) public files; // ipfsCID => FileMetadata
    mapping(address => string[]) public userFiles; // uploader => array of ipfsCIDs
    mapping(address => mapping(string => bool)) public accessControl; // user => ipfsCID => hasAccess
    mapping(string => string[]) public keywordToFiles; // keywordHash => array of ipfsCIDs
    mapping(address => string[]) public sharedWithUser; // user => array of ipfsCIDs shared with them
    mapping(string => mapping(address => EncryptedFileKey)) public encryptedKeys; // ipfsCID => user => encrypted keys
    mapping(address => string) public userPublicKeys; // user address => RSA public key

    // Events
    event UserRegistered(address indexed userAddress, Role role, string publicKey, uint256 timestamp);
    event FileUploaded(
        string indexed ipfsCID,
        string fileName,
        address indexed uploader,
        string fileHash,
        string keywordHash,
        uint256 timestamp
    );
    event AccessGranted(address indexed user, string indexed ipfsCID, address indexed grantedBy, uint256 timestamp);
    event AccessRevoked(address indexed user, string indexed ipfsCID, address indexed revokedBy, uint256 timestamp);
    event FileSearched(address indexed searcher, string keywordHash, uint256 resultCount, uint256 timestamp);
    event RoleChanged(address indexed user, Role oldRole, Role newRole, uint256 timestamp);

    // Modifiers
    modifier onlyAdmin() {
        require(users[msg.sender].role == Role.Administrator, "Only administrator can perform this action");
        _;
    }

    modifier onlyRegistered() {
        require(users[msg.sender].isRegistered, "User not registered");
        _;
    }

    modifier onlyUploader() {
        require(
            users[msg.sender].role == Role.Uploader || users[msg.sender].role == Role.Administrator,
            "Only uploader or administrator can perform this action"
        );
        _;
    }

    modifier fileExists(string memory ipfsCID) {
        require(files[ipfsCID].exists, "File does not exist");
        _;
    }

    constructor() {
        admin = msg.sender;
        users[msg.sender] = User({
            userAddress: msg.sender,
            role: Role.Administrator,
            isRegistered: true,
            registeredAt: block.timestamp
        });
        userCount = 1;

        emit UserRegistered(msg.sender, Role.Administrator, "", block.timestamp);
    }

    /**
     * @dev Register a new user with a specific role and public key
     * @param userAddress Address of the user to register
     * @param role Role to assign (1=Administrator, 2=Uploader, 3=Viewer)
     * @param publicKey RSA public key for the user
     */
    function registerUser(address userAddress, uint8 role, string memory publicKey) public onlyAdmin {
        require(!users[userAddress].isRegistered, "User already registered");
        require(role >= 1 && role <= 3, "Invalid role");
        require(userAddress != address(0), "Invalid address");

        Role userRole = Role(role);
        users[userAddress] = User({
            userAddress: userAddress,
            role: userRole,
            isRegistered: true,
            registeredAt: block.timestamp
        });

        // Store user's public key
        if (bytes(publicKey).length > 0) {
            userPublicKeys[userAddress] = publicKey;
        }

        userCount++;

        emit UserRegistered(userAddress, userRole, publicKey, block.timestamp);
    }

    /**
     * @dev Update user's public key
     * @param publicKey RSA public key
     */
    function updatePublicKey(string memory publicKey) public onlyRegistered {
        require(bytes(publicKey).length > 0, "Public key cannot be empty");
        userPublicKeys[msg.sender] = publicKey;
    }

    /**
     * @dev Change user role
     * @param userAddress Address of the user
     * @param newRole New role to assign
     */
    function changeUserRole(address userAddress, uint8 newRole) public onlyAdmin {
        require(users[userAddress].isRegistered, "User not registered");
        require(newRole >= 1 && newRole <= 3, "Invalid role");
        require(userAddress != admin, "Cannot change admin role");

        Role oldRole = users[userAddress].role;
        Role roleEnum = Role(newRole);
        users[userAddress].role = roleEnum;

        emit RoleChanged(userAddress, oldRole, roleEnum, block.timestamp);
    }

    /**
     * @dev Upload file metadata to blockchain with encrypted keys
     * @param fileHash SHA-256 hash of the file content
     * @param fileName Name of the file
     * @param keywordHash SHA-256 hash of keywords for searchable encryption
     * @param ipfsCID IPFS Content Identifier
     * @param encryptedKey RSA-encrypted AES key (encrypted with uploader's public key)
     * @param encryptedIV RSA-encrypted IV (encrypted with uploader's public key)
     */
    function uploadFile(
        string memory fileHash,
        string memory fileName,
        string memory keywordHash,
        string memory ipfsCID,
        string memory encryptedKey,
        string memory encryptedIV
    ) public onlyRegistered onlyUploader {
        require(bytes(ipfsCID).length > 0, "IPFS CID cannot be empty");
        require(bytes(fileName).length > 0, "File name cannot be empty");
        require(!files[ipfsCID].exists, "File already exists");

        files[ipfsCID] = FileMetadata({
            fileName: fileName,
            fileHash: fileHash,
            keywordHash: keywordHash,
            ipfsCID: ipfsCID,
            uploader: msg.sender,
            timestamp: block.timestamp,
            exists: true
        });

        userFiles[msg.sender].push(ipfsCID);
        keywordToFiles[keywordHash].push(ipfsCID);

        // Grant automatic access to uploader
        accessControl[msg.sender][ipfsCID] = true;

        // Store encrypted keys for the uploader
        encryptedKeys[ipfsCID][msg.sender] = EncryptedFileKey({
            encryptedKey: encryptedKey,
            encryptedIV: encryptedIV,
            exists: true
        });

        fileCount++;

        emit FileUploaded(ipfsCID, fileName, msg.sender, fileHash, keywordHash, block.timestamp);
    }

    /**
     * @dev Grant access to a file with encrypted keys for recipient
     * @param userAddress Address to grant access to
     * @param ipfsCID IPFS CID of the file
     * @param encryptedKey RSA-encrypted AES key for recipient
     * @param encryptedIV RSA-encrypted IV for recipient
     */
    function grantAccess(
        address userAddress,
        string memory ipfsCID,
        string memory encryptedKey,
        string memory encryptedIV
    )
        public
        onlyRegistered
        fileExists(ipfsCID)
    {
        require(users[userAddress].isRegistered, "Target user not registered");
        require(
            msg.sender == files[ipfsCID].uploader || users[msg.sender].role == Role.Administrator,
            "Only file owner or admin can grant access"
        );
        require(!accessControl[userAddress][ipfsCID], "User already has access");
        require(bytes(userPublicKeys[userAddress]).length > 0, "Recipient has no public key registered");

        accessControl[userAddress][ipfsCID] = true;
        sharedWithUser[userAddress].push(ipfsCID);

        // Store encrypted keys for the recipient
        encryptedKeys[ipfsCID][userAddress] = EncryptedFileKey({
            encryptedKey: encryptedKey,
            encryptedIV: encryptedIV,
            exists: true
        });

        emit AccessGranted(userAddress, ipfsCID, msg.sender, block.timestamp);
    }

    /**
     * @dev Revoke access from a user for a specific file
     * @param userAddress Address of the user to revoke access
     * @param ipfsCID IPFS CID of the file
     */
    function revokeAccess(address userAddress, string memory ipfsCID)
        public
        onlyRegistered
        fileExists(ipfsCID)
    {
        require(
            files[ipfsCID].uploader == msg.sender || users[msg.sender].role == Role.Administrator,
            "Only file owner or administrator can revoke access"
        );
        require(accessControl[userAddress][ipfsCID], "User does not have access");
        require(files[ipfsCID].uploader != userAddress, "Cannot revoke access from file owner");

        accessControl[userAddress][ipfsCID] = false;

        emit AccessRevoked(userAddress, ipfsCID, msg.sender, block.timestamp);
    }

    /**
     * @dev Search for files using keyword hash (searchable encryption trapdoor)
     * @param keywordHash SHA-256 hash of the search keyword
     * @return Array of IPFS CIDs matching the keyword
     */
    function searchFile(string memory keywordHash)
        public
        onlyRegistered
        returns (string[] memory)
    {
        string[] memory results = keywordToFiles[keywordHash];

        emit FileSearched(msg.sender, keywordHash, results.length, block.timestamp);

        return results;
    }

    /**
     * @dev Get all files uploaded by the caller
     * @return Array of IPFS CIDs
     */
    function getMyFiles() public view onlyRegistered returns (string[] memory) {
        return userFiles[msg.sender];
    }

    /**
     * @dev Get all files shared with the caller
     * @return Array of IPFS CIDs
     */
    function getSharedFiles() public view onlyRegistered returns (string[] memory) {
        address user = msg.sender;
        string[] memory allShared = sharedWithUser[user];

        // Count accessible files
        uint256 accessibleCount = 0;
        for (uint256 i = 0; i < allShared.length; i++) {
            if (accessControl[user][allShared[i]]) {
                accessibleCount++;
            }
        }

        // Build result array
        string[] memory result = new string[](accessibleCount);
        uint256 index = 0;
        for (uint256 i = 0; i < allShared.length; i++) {
            if (accessControl[user][allShared[i]]) {
                result[index] = allShared[i];
                index++;
            }
        }

        return result;
    }

    /**
     * @dev Get all files in the system (Admin only)
     * @return Array of IPFS CIDs
     */
    function getAllFiles() public view onlyAdmin returns (string[] memory) {
        string[] memory allFiles = new string[](fileCount);
        uint256 index = 0;

        // This is a simplified implementation
        // In production, maintain a separate array of all file CIDs
        return allFiles;
    }

    /**
     * @dev Check if user has access to a file
     * @param userAddress Address of the user
     * @param ipfsCID IPFS CID of the file
     * @return Boolean indicating access status
     */
    function hasAccess(address userAddress, string memory ipfsCID)
        public
        view
        fileExists(ipfsCID)
        returns (bool)
    {
        return accessControl[userAddress][ipfsCID];
    }

    /**
     * @dev Get file metadata
     * @param ipfsCID IPFS CID of the file
     * @return FileMetadata struct
     */
    /**
     * @dev Get encrypted keys for a file
     * @param ipfsCID IPFS CID of the file
     * @return encryptedKey RSA-encrypted AES key
     * @return encryptedIV RSA-encrypted IV
     */
    function getEncryptedKeys(string memory ipfsCID)
        public
        view
        onlyRegistered
        fileExists(ipfsCID)
        returns (string memory encryptedKey, string memory encryptedIV)
    {
        require(
            accessControl[msg.sender][ipfsCID],
            "You do not have access to this file"
        );
        require(
            encryptedKeys[ipfsCID][msg.sender].exists,
            "No encrypted keys found for this user"
        );

        EncryptedFileKey memory keys = encryptedKeys[ipfsCID][msg.sender];
        return (keys.encryptedKey, keys.encryptedIV);
    }

    /**
     * @dev Get user's public key
     * @param userAddress Address of the user
     * @return publicKey RSA public key
     */
    function getUserPublicKey(address userAddress)
        public
        view
        returns (string memory publicKey)
    {
        require(users[userAddress].isRegistered, "User not registered");
        return userPublicKeys[userAddress];
    }

    function getFileMetadata(string memory ipfsCID)
        public
        view
        onlyRegistered
        fileExists(ipfsCID)
        returns (FileMetadata memory)
    {
        require(
            accessControl[msg.sender][ipfsCID] || users[msg.sender].role == Role.Administrator,
            "No access to this file"
        );
        return files[ipfsCID];
    }

    /**
     * @dev Get user information
     * @param userAddress Address of the user
     * @return User struct
     */
    function getUserInfo(address userAddress) public view returns (User memory) {
        return users[userAddress];
    }

    /**
     * @dev Get caller's role
     * @return Role of the caller
     */
    function getMyRole() public view onlyRegistered returns (Role) {
        return users[msg.sender].role;
    }

    /**
     * @dev Get total statistics
     * @return fileCount, userCount
     */
    function getStatistics() public view returns (uint256, uint256) {
        return (fileCount, userCount);
    }
}
