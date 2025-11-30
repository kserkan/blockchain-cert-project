// dapp/scripts/deploy.js
const hre = require("hardhat");

async function main() {
  // Kontrat fabrikasını çağır
  const CertificateRegistry = await hre.ethers.getContractFactory("CertificateRegistry");

  // Kontratı dağıt (deploy)
  console.log("Kontrat dağıtılıyor...");
  const registry = await CertificateRegistry.deploy();

  // İşlemin tamamlanmasını bekle
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  
  console.log("CertificateRegistry şuraya dağıtıldı:", address);
  console.log("Bu adresi bir yere not edin, istemci (client) tarafında kullanacağız!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});