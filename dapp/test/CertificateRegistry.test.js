const { expect } = require("chai");
const { ethers } = require("hardhat");
const { anyValue } = require("@nomicfoundation/hardhat-chai-matchers/withArgs");

describe("CertificateRegistry", function () {
  let registry;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();
    const CertificateRegistry = await ethers.getContractFactory("CertificateRegistry");
    registry = await CertificateRegistry.deploy();
    await registry.waitForDeployment();
  });

  it("Sertifika oluşturmalı (Issue)", async function () {
    const id = ethers.encodeBytes32String("CERT-001");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("OgrNo|AdSoyad|Salt"));
    const title = "Yazilim Muhendisligi Diplomasi";
    const issuer = "KTUN";
    const expiresAt = 0;

    await expect(registry.issue(id, holderHash, title, issuer, expiresAt))
      .to.emit(registry, "CertificateIssued")
      .withArgs(id, holderHash, title, issuer, anyValue, expiresAt);
  });

  it("Geçerli sertifikayı doğrulamalı (Verify)", async function () {
    const id = ethers.encodeBytes32String("CERT-002");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("TestUser"));
    
    await registry.issue(id, holderHash, "Basari Belgesi", "KTUN", 0);

    const result = await registry.verify(id, holderHash);
    
    expect(result[0]).to.be.true;
    expect(result[1]).to.be.false;
    expect(result[4]).to.equal("Basari Belgesi");
  });

  it("Sertifikayı iptal edebilmeli (Revoke)", async function () {
    const id = ethers.encodeBytes32String("CERT-003");
    const holderHash = ethers.keccak256(ethers.toUtf8Bytes("RevokeUser"));
    
    await registry.issue(id, holderHash, "Iptal Edilecek Belge", "KTUN", 0);
    
    await registry.revoke(id);

    const result = await registry.verify(id, holderHash);
    expect(result[0]).to.be.false; 
    expect(result[1]).to.be.true; 
  });
});