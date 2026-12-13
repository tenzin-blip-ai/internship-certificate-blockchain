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

  const document = "Demo Student - ABC Company - Business Intern - 2026-12-08";

  const documentHash = ethers.id(document);
  const ipfsCID = "demo-ipfs-cid";

  const tx = await certificate.issueCertificate(
    documentHash,
    ipfsCID
  );

  await tx.wait();

  console.log("Certificate issued successfully!");

  const id = await certificate.certificateCount();
  const result = await certificate.verifyCertificate(id);

  console.log("Certificate ID:", id.toString());
  console.log("Document Hash:", result.documentHash);
  console.log("IPFS Reference:", result.ipfsCID);
  console.log("Issuer:", result.issuer);
  console.log("Issued At:", result.issuedAt.toString());
  console.log("Valid:", result.isValid);

  const verified = await certificate.verifyByHash(documentHash);

  console.log("Hash Verification:", verified);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});