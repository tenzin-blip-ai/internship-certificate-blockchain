import { expect } from "chai";
import { network } from "hardhat";

describe("InternshipCertificate", function () {
  async function deployContract() {
    const { ethers } = await network.connect();

    const certificate = await ethers.deployContract(
      "InternshipCertificate"
    );

    await certificate.waitForDeployment();

    return certificate;
  }

  it("Should issue a certificate", async function () {
    const certificate = await deployContract();

    await certificate.issueCertificate(
      "Test Student",
      "ABC Company",
      "Business Intern",
      "2026-12-08"
    );

    const result = await certificate.verifyCertificate(1);

    expect(result.studentName).to.equal("Test Student");
    expect(result.isValid).to.equal(true);
  });

  it("Should revoke a certificate", async function () {
    const certificate = await deployContract();

    await certificate.issueCertificate(
      "Test Student",
      "ABC Company",
      "Business Intern",
      "2026-12-08"
    );

    await certificate.revokeCertificate(1);

    const result = await certificate.verifyCertificate(1);

    expect(result.isValid).to.equal(false);
  });

  it("Should reject a nonexistent certificate", async function () {
    const certificate = await deployContract();

    await expect(
      certificate.verifyCertificate(999)
    ).to.be.revertedWith("Certificate does not exist");
  });
});