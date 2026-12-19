# Blockchain-Based Internship Certificate System
## Beginner-Friendly User Manual

**Prepared by:** Sabita

### 1. Introduction

The Blockchain-Based Internship Certificate System is a web application that allows users to verify internship certificates using blockchain technology. Users can check certificate information, download original certificates, upload documents for verification, and view blockchain activity history.

### 2. Open the Website

1. Open Google Chrome or another web browser.
2. Visit https://internship-certificate-blockchain.vercel.app.
3. The homepage displays Public Verification Mode. No wallet connection is needed.
4. Explore the certificate verification and blockchain activity sections.
5. ![Project Homepage](../screenshots/homepage.png)

### 3. Verify Certificate ID 1

1. Find the "Verify Certificate by ID" section.
2. Enter `1` in the certificate ID field.
3. Click "Verify Certificate".
4. Wait for the certificate information to appear.
5. Check the verification status.
6. ![Certificate ID 1 - Valid](../screenshots/certificate1.png)


**Observation:** Certificate ID 1 displayed a VALID status. The page also showed certificate details, including its document hash, IPFS CID, issuer, and issue date.

### 4. Verify Certificate ID 2

1. Return to the certificate ID input field.
2. Enter `2`.
3. Click "Verify Certificate".
4. Review the verification result.
5. ![Certificate ID 2 - Revoked](../screenshots/certificate2.png)

**Observation:** Certificate ID 2 displayed a REVOKED status. This shows that the system can identify certificates that have been revoked.

### 5. Download the Original Certificate Using IPFS

1. Verify Certificate ID 1.
2. Locate the "View Original IPFS Certificate" link.
3. Click the link to open the original document.
4. Download the certificate to your computer.
5. ![Document Verification - Valid](../screenshots/public-document-valid.png)

IPFS provides a way to access the original certificate document.

### 6. Verify a Certificate by Uploading a Document

1. Find the "Verify Certificate by Document" section.
2. Click "Choose File".
3. Select the downloaded original certificate.
4. Click the verification button.
5. Review the result displayed by the system.
 
![Document Verification - Valid](../screenshots/public-document-valid.png)

The application checks whether the uploaded document matches the registered certificate.

### 7. Check Blockchain Activity History

1. Scroll to the "Blockchain Activity History" section.
2. Click "Refresh History".
3. Review the available activity records.
4. Check the displayed certificate and transaction information.

This section helps users understand certificate-related activities recorded on the blockchain.

### 8. Other Available Features (Local Development Only)

The public website currently disables wallet connection, issuance and revocation while the MetaMask security warning is under review. Authorized issuer workflows are available on the loopback-hosted local Hardhat test network as described in the README.

### 9. Conclusion

The Blockchain-Based Internship Certificate System makes certificate verification easier and more transparent. Users can verify certificates by ID, access original documents through IPFS, upload certificates for verification, and review blockchain activity history.

Testing Certificate ID 1 and Certificate ID 2 demonstrated that the application can display different certificate statuses, including VALID and REVOKED. The system provides a useful way to improve trust and transparency in internship certificate verification.

## Wallet Safety Note

Public certificate verification does not require a wallet.
Do not connect MetaMask or approve transactions if a security
warning appears. The warning must be investigated and resolved
before public wallet-based operations are demonstrated. [Security review request #324584](https://github.com/MetaMask/eth-phishing-detect/issues/324584) is open.

