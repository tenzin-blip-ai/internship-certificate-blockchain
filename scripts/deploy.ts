import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();

  const certificate = await ethers.deployContract(
    "InternshipCertificate"
  );

  await certificate.waitForDeployment();

  console.log(
    "InternshipCertificate deployed to:",
    await certificate.getAddress()
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});