const SecureShare = artifacts.require("SecureShare");

module.exports = function (deployer) {
  deployer.deploy(SecureShare);
};
