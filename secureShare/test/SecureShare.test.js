const SecureShare = artifacts.require("SecureShare");
const truffleAssert = require('truffle-assertions');

contract("SecureShare", (accounts) => {
  let secureShare;
  const admin = accounts[0];
  const uploader1 = accounts[1];
  const uploader2 = accounts[2];
  const viewer1 = accounts[3];
  const viewer2 = accounts[4];

  const ROLE_ADMIN = 1;
  const ROLE_UPLOADER = 2;
  const ROLE_VIEWER = 3;

  // Sample data
  const sampleFile = {
    fileName: "test-document.pdf",
    fileHash: "0x" + "a".repeat(64), // Mock SHA-256 hash
    keywordHash: "0x" + "b".repeat(64), // Mock keyword hash
    ipfsCID: "QmTest123456789"
  };

  beforeEach(async () => {
    secureShare = await SecureShare.new({ from: admin });
  });

  describe("Contract Deployment", () => {
    it("should deploy successfully", async () => {
      assert.ok(secureShare.address);
    });

    it("should set deployer as admin", async () => {
      const userInfo = await secureShare.getUserInfo(admin);
      assert.equal(userInfo.role.toString(), ROLE_ADMIN.toString(), "Deployer should be admin");
      assert.equal(userInfo.isRegistered, true, "Deployer should be registered");
    });

    it("should initialize counters correctly", async () => {
      const stats = await secureShare.getStatistics();
      assert.equal(stats[0].toString(), "0", "File count should be 0");
      assert.equal(stats[1].toString(), "1", "User count should be 1 (admin)");
    });
  });

  describe("User Registration", () => {
    it("should allow admin to register new users", async () => {
      const tx = await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });

      // Check event emission
      truffleAssert.eventEmitted(tx, 'UserRegistered', (ev) => {
        return ev.userAddress === uploader1 && ev.role.toString() === ROLE_UPLOADER.toString();
      });

      // Verify user info
      const userInfo = await secureShare.getUserInfo(uploader1);
      assert.equal(userInfo.role.toString(), ROLE_UPLOADER.toString());
      assert.equal(userInfo.isRegistered, true);
    });

    it("should not allow non-admin to register users", async () => {
      await truffleAssert.reverts(
        secureShare.registerUser(viewer1, ROLE_VIEWER, { from: uploader1 }),
        "Only administrator can perform this action"
      );
    });

    it("should not allow duplicate registration", async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });

      await truffleAssert.reverts(
        secureShare.registerUser(uploader1, ROLE_VIEWER, { from: admin }),
        "User already registered"
      );
    });

    it("should not allow invalid role", async () => {
      await truffleAssert.reverts(
        secureShare.registerUser(uploader1, 0, { from: admin }),
        "Invalid role"
      );

      await truffleAssert.reverts(
        secureShare.registerUser(uploader1, 4, { from: admin }),
        "Invalid role"
      );
    });

    it("should increment user count on registration", async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });

      const stats = await secureShare.getStatistics();
      assert.equal(stats[1].toString(), "3", "User count should be 3");
    });
  });

  describe("Role Management", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
    });

    it("should allow admin to change user role", async () => {
      const tx = await secureShare.changeUserRole(uploader1, ROLE_VIEWER, { from: admin });

      truffleAssert.eventEmitted(tx, 'RoleChanged', (ev) => {
        return ev.user === uploader1 &&
               ev.oldRole.toString() === ROLE_UPLOADER.toString() &&
               ev.newRole.toString() === ROLE_VIEWER.toString();
      });

      const userInfo = await secureShare.getUserInfo(uploader1);
      assert.equal(userInfo.role.toString(), ROLE_VIEWER.toString());
    });

    it("should not allow non-admin to change roles", async () => {
      await truffleAssert.reverts(
        secureShare.changeUserRole(uploader1, ROLE_VIEWER, { from: uploader1 }),
        "Only administrator can perform this action"
      );
    });

    it("should not allow changing admin's own role", async () => {
      await truffleAssert.reverts(
        secureShare.changeUserRole(admin, ROLE_UPLOADER, { from: admin }),
        "Cannot change admin role"
      );
    });
  });

  describe("File Upload", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });
    });

    it("should allow uploader to upload file", async () => {
      const tx = await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );

      truffleAssert.eventEmitted(tx, 'FileUploaded', (ev) => {
        return ev.ipfsCID === sampleFile.ipfsCID &&
               ev.fileName === sampleFile.fileName &&
               ev.uploader === uploader1;
      });

      const metadata = await secureShare.getFileMetadata(sampleFile.ipfsCID, { from: uploader1 });
      assert.equal(metadata.fileName, sampleFile.fileName);
      assert.equal(metadata.uploader, uploader1);
    });

    it("should allow admin to upload file", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: admin }
      );

      const metadata = await secureShare.getFileMetadata(sampleFile.ipfsCID, { from: admin });
      assert.equal(metadata.uploader, admin);
    });

    it("should not allow viewer to upload file", async () => {
      await truffleAssert.reverts(
        secureShare.uploadFile(
          sampleFile.fileHash,
          sampleFile.fileName,
          sampleFile.keywordHash,
          sampleFile.ipfsCID,
          { from: viewer1 }
        ),
        "Only uploader or administrator can perform this action"
      );
    });

    it("should automatically grant access to uploader", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );

      const hasAccess = await secureShare.hasAccess(uploader1, sampleFile.ipfsCID);
      assert.equal(hasAccess, true);
    });

    it("should increment file count", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );

      const stats = await secureShare.getStatistics();
      assert.equal(stats[0].toString(), "1", "File count should be 1");
    });

    it("should not allow duplicate file CID", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );

      await truffleAssert.reverts(
        secureShare.uploadFile(
          sampleFile.fileHash,
          sampleFile.fileName,
          sampleFile.keywordHash,
          sampleFile.ipfsCID,
          { from: uploader1 }
        ),
        "File already exists"
      );
    });
  });

  describe("Access Control", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });

      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );
    });

    it("should allow file owner to grant access", async () => {
      const tx = await secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 });

      truffleAssert.eventEmitted(tx, 'AccessGranted', (ev) => {
        return ev.user === viewer1 && ev.ipfsCID === sampleFile.ipfsCID;
      });

      const hasAccess = await secureShare.hasAccess(viewer1, sampleFile.ipfsCID);
      assert.equal(hasAccess, true);
    });

    it("should allow admin to grant access", async () => {
      await secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: admin });

      const hasAccess = await secureShare.hasAccess(viewer1, sampleFile.ipfsCID);
      assert.equal(hasAccess, true);
    });

    it("should not allow non-owner to grant access", async () => {
      await secureShare.registerUser(uploader2, ROLE_UPLOADER, { from: admin });

      await truffleAssert.reverts(
        secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader2 }),
        "Only file owner or administrator can grant access"
      );
    });

    it("should allow file owner to revoke access", async () => {
      await secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 });

      const tx = await secureShare.revokeAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 });

      truffleAssert.eventEmitted(tx, 'AccessRevoked', (ev) => {
        return ev.user === viewer1 && ev.ipfsCID === sampleFile.ipfsCID;
      });

      const hasAccess = await secureShare.hasAccess(viewer1, sampleFile.ipfsCID);
      assert.equal(hasAccess, false);
    });

    it("should not allow revoking owner's access", async () => {
      await truffleAssert.reverts(
        secureShare.revokeAccess(uploader1, sampleFile.ipfsCID, { from: admin }),
        "Cannot revoke access from file owner"
      );
    });

    it("should not grant access if user already has access", async () => {
      await secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 });

      await truffleAssert.reverts(
        secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 }),
        "User already has access"
      );
    });
  });

  describe("File Retrieval", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });
    });

    it("should return user's uploaded files", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        "QmFile1",
        { from: uploader1 }
      );

      await secureShare.uploadFile(
        sampleFile.fileHash,
        "file2.pdf",
        sampleFile.keywordHash,
        "QmFile2",
        { from: uploader1 }
      );

      const myFiles = await secureShare.getMyFiles({ from: uploader1 });
      assert.equal(myFiles.length, 2);
      assert.equal(myFiles[0], "QmFile1");
      assert.equal(myFiles[1], "QmFile2");
    });

    it("should return files shared with user", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        "QmFile1",
        { from: uploader1 }
      );

      await secureShare.grantAccess(viewer1, "QmFile1", { from: uploader1 });

      const sharedFiles = await secureShare.getSharedFiles({ from: viewer1 });
      assert.equal(sharedFiles.length, 1);
      assert.equal(sharedFiles[0], "QmFile1");
    });

    it("should not return revoked access files in shared files", async () => {
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        "QmFile1",
        { from: uploader1 }
      );

      await secureShare.grantAccess(viewer1, "QmFile1", { from: uploader1 });
      await secureShare.revokeAccess(viewer1, "QmFile1", { from: uploader1 });

      const sharedFiles = await secureShare.getSharedFiles({ from: viewer1 });
      assert.equal(sharedFiles.length, 0);
    });
  });

  describe("File Search", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });
    });

    it("should find files by keyword hash", async () => {
      const keywordHash = "0x" + "c".repeat(64);

      await secureShare.uploadFile(
        sampleFile.fileHash,
        "file1.pdf",
        keywordHash,
        "QmFile1",
        { from: uploader1 }
      );

      await secureShare.uploadFile(
        sampleFile.fileHash,
        "file2.pdf",
        keywordHash,
        "QmFile2",
        { from: uploader1 }
      );

      const tx = await secureShare.searchFile(keywordHash, { from: viewer1 });

      truffleAssert.eventEmitted(tx, 'FileSearched', (ev) => {
        return ev.searcher === viewer1 &&
               ev.keywordHash === keywordHash &&
               ev.resultCount.toString() === "2";
      });
    });

    it("should emit search event with correct result count", async () => {
      const keywordHash = "0x" + "d".repeat(64);

      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        keywordHash,
        "QmFile1",
        { from: uploader1 }
      );

      const tx = await secureShare.searchFile(keywordHash, { from: viewer1 });

      truffleAssert.eventEmitted(tx, 'FileSearched', (ev) => {
        return ev.resultCount.toString() === "1";
      });
    });

    it("should require user to be registered for search", async () => {
      await truffleAssert.reverts(
        secureShare.searchFile(sampleFile.keywordHash, { from: accounts[9] }),
        "User not registered"
      );
    });
  });

  describe("Gas Consumption", () => {
    beforeEach(async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });
    });

    it("should measure gas for user registration", async () => {
      const tx = await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });
      console.log(`      Gas used for user registration: ${tx.receipt.gasUsed}`);
      assert.ok(tx.receipt.gasUsed < 200000, "Gas usage should be reasonable");
    });

    it("should measure gas for file upload", async () => {
      const tx = await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );
      console.log(`      Gas used for file upload: ${tx.receipt.gasUsed}`);
      assert.ok(tx.receipt.gasUsed < 500000, "Gas usage should be reasonable");
    });

    it("should measure gas for access grant", async () => {
      await secureShare.registerUser(viewer1, ROLE_VIEWER, { from: admin });
      await secureShare.uploadFile(
        sampleFile.fileHash,
        sampleFile.fileName,
        sampleFile.keywordHash,
        sampleFile.ipfsCID,
        { from: uploader1 }
      );

      const tx = await secureShare.grantAccess(viewer1, sampleFile.ipfsCID, { from: uploader1 });
      console.log(`      Gas used for access grant: ${tx.receipt.gasUsed}`);
      assert.ok(tx.receipt.gasUsed < 200000, "Gas usage should be reasonable");
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty file name", async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });

      await truffleAssert.reverts(
        secureShare.uploadFile(
          sampleFile.fileHash,
          "",
          sampleFile.keywordHash,
          sampleFile.ipfsCID,
          { from: uploader1 }
        ),
        "File name cannot be empty"
      );
    });

    it("should handle empty IPFS CID", async () => {
      await secureShare.registerUser(uploader1, ROLE_UPLOADER, { from: admin });

      await truffleAssert.reverts(
        secureShare.uploadFile(
          sampleFile.fileHash,
          sampleFile.fileName,
          sampleFile.keywordHash,
          "",
          { from: uploader1 }
        ),
        "IPFS CID cannot be empty"
      );
    });

    it("should handle zero address registration", async () => {
      await truffleAssert.reverts(
        secureShare.registerUser("0x0000000000000000000000000000000000000000", ROLE_VIEWER, { from: admin }),
        "Invalid address"
      );
    });
  });
});
