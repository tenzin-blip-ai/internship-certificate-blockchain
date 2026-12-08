import { network } from "hardhat";
import { readFileSync } from "node:fs";

async function main() {
  const { ethers } = await network.connect();

  const address = readFileSync(
    "scripts/contract-address.txt",
    "utf8"
  ).trim();

  const certificate = await ethers.getContractAt(
    "InternshipCertificate",
    address
  );

  const tx = await certificate.issueCertificate(
    "Demo Student",
    "ABC Company",
    "Business Intern",
    "2026-12-08"
  );

  await tx.wait();

  console.log("Certificate issued successfully!");

  const id = await certificate.certificateCount();
  const result = await certificate.verifyCertificate(id);

  console.log("Certificate ID:", id.toString());
  console.log("Certificate details:", result);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});