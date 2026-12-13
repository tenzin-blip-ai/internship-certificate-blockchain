import { expect } from "chai";
import { network } from "hardhat";

describe("InternshipCertificate", function () {
  async function deployContract() {
    const { ethers } = await network.connect();
    const [owner, otherUser] = await ethers.getSigners();

    const certificate = await ethers.deployContract(
      "InternshipCertificate"
    );

    await certificate.waitForDeployment();

    const documentHash = ethers.id("Sample Internship Certificate");
    const ipfsCID = "demo-ipfs-cid";

    return { certificate, owner, otherUser, documentHash, ipfsCID };
  }

  it("Should issue a certificate", async function () {
    const { certificate, documentHash, ipfsCID, owner } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);

    const result = await certificate.verifyCertificate(1);

    expect(result.documentHash).to.equal(documentHash);
    expect(result.ipfsCID).to.equal(ipfsCID);
    expect(result.issuer).to.equal(owner.address);
    expect(result.isValid).to.equal(true);
  });

  it("Should verify a certificate by hash", async function () {
    const { certificate, documentHash, ipfsCID } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);

    expect(
      await certificate.verifyByHash(documentHash)
    ).to.equal(true);
  });

  it("Should revoke a certificate", async function () {
    const { certificate, documentHash, ipfsCID } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);
    await certificate.revokeCertificate(1);

    const result = await certificate.verifyCertificate(1);

    expect(result.isValid).to.equal(false);
    expect(
      await certificate.verifyByHash(documentHash)
    ).to.equal(false);
  });

  it("Should reject a nonexistent certificate", async function () {
    const { certificate } = await deployContract();

    await expect(
      certificate.verifyCertificate(999)
    ).to.be.revertedWith("Certificate does not exist");
  });

  it("Should prevent duplicate certificates", async function () {
    const { certificate, documentHash, ipfsCID } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);

    await expect(
      certificate.issueCertificate(documentHash, ipfsCID)
    ).to.be.revertedWith("Certificate already exists");
  });

  it("Should reject unauthorized issuance", async function () {
    const { certificate, otherUser, documentHash, ipfsCID } =
      await deployContract();

    await expect(
      certificate.connect(otherUser).issueCertificate(
        documentHash, ipfsCID
      )
    ).to.be.revertedWith("Unauthorized access");
  });

  it("Should reject unauthorized revocation", async function () {
    const { certificate, otherUser, documentHash, ipfsCID } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);

    await expect(
      certificate.connect(otherUser).revokeCertificate(1)
    ).to.be.revertedWith("Unauthorized access");
  });

  it("Should reject an empty document hash", async function () {
    const { certificate, ipfsCID } = await deployContract();

    await expect(
      certificate.issueCertificate(
        "0x" + "00".repeat(32), ipfsCID
      )
    ).to.be.revertedWith("Invalid document hash");
  });

  it("Should reject an empty IPFS reference", async function () {
    const { certificate, documentHash } = await deployContract();

    await expect(
      certificate.issueCertificate(documentHash, "")
    ).to.be.revertedWith("IPFS CID is required");
  });

  it("Should prevent repeated revocation", async function () {
    const { certificate, documentHash, ipfsCID } =
      await deployContract();

    await certificate.issueCertificate(documentHash, ipfsCID);
    await certificate.revokeCertificate(1);

    await expect(
      certificate.revokeCertificate(1)
    ).to.be.revertedWith("Certificate already revoked");
  });
});