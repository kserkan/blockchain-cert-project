require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    // Docker içinden "ganache" servisine erişim
    localhost: {
      url: "http://ganache:8545",
      chainId: 1337,
    },
    // Hardhat varsayılan ağı
    hardhat: {
      chainId: 1337
    }
  }
};