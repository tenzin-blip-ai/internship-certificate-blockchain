# Blockchain-Based Internship Certificate System

## Live Demo

- Website: https://internship-certificate-blockchain.vercel.app
- Network: Ethereum Sepolia (chain ID 11155111)
- Hosting: Vercel
- Public verification and activity history do not require a wallet.

> **Current public demonstration mode (20 December 2026):** The Vercel site is read-only. Verify certificate ID `1` (VALID), ID `2` (REVOKED), verify a document hash, or refresh the blockchain activity history without connecting a wallet. Wallet connection, issuance and revocation on the public frontend are disabled pending a security review. These issuer operations remain available on the local Hardhat chain (31337) using `localhost` or `127.0.0.1`. [Review request #324584](https://github.com/MetaMask/eth-phishing-detect/issues/324584) is open; the warning has not been resolved. Do not bypass wallet security warnings.

## Project Overview

A decentralized internship certificate management and verification system developed using Ethereum, Solidity, React, MetaMask, and IPFS.

The system allows authorized issuers to register and revoke internship certificates while enabling users to verify certificate authenticity using a certificate ID or the original digital document.

Instead of storing personal information directly on the blockchain, the system stores cryptographic document hashes and IPFS content identifiers.

## Problem Statement

Traditional internship certificates can be forged, modified, or duplicated. Employers may also experience difficulties verifying certificates issued by different organizations.

This project provides a blockchain-based solution that improves certificate integrity, transparency, and verification reliability.

## Project Objectives

- Reduce internship certificate fraud.
- Prevent unauthorized certificate issuance and revocation.
- Enable document authenticity verification.
- Detect modifications to registered certificate documents.
- Maintain transparent blockchain transaction records.
- Reduce on-chain storage requirements through IPFS.
- Provide an accessible and interactive web interface.

## Why Blockchain Instead of a Traditional Database?

A traditional database could store certificates, but employers would have to trust whoever controls it. An administrator could edit or delete records, possibly without outsiders noticing.

| Requirement | Traditional database | This system (Ethereum) |
|---|---|---|
| Changing past records | Administrators can edit or delete | Past transactions cannot practically be rewritten |
| Verification | Usually through the owner's server or API | Anyone can read the contract through any Sepolia node |
| Audit history | Depends on logs the owner controls | Issuance and revocation events are public |
| Write access | Server-side accounts | Enforced by the smart contract |
| Availability of records | Depends on one organization | Replicated across network nodes |

### Trade-offs

A database is faster, cheaper, easier to update, and better for private data. Blockchain writes cost gas and are public, so only document hashes, IPFS CIDs and issuer addresses are recorded, not personal details.

Blockchain does not prove that a certificate's claims are true. Verifiers must still trust the issuer and confirm that the issuer's wallet address really belongs to that organization. This prototype has a single issuer and uses a test network, so it demonstrates the approach rather than a production service.

## Key Features

- React-based web application.
- MetaMask wallet connection for authorized issuer transactions in local development; disabled on the public website.
- Wallet-free public verification and blockchain history.
- Authorized issuer identification.
- Certificate document upload.
- Automatic Keccak-256 document hashing.
- IPFS content identifier registration.
- Certificate issuance through smart contracts.
- Certificate verification by ID.
- Certificate verification by document hash.
- Duplicate certificate prevention.
- Certificate revocation.
- Blockchain activity history.
- Transaction confirmation and error handling.
- Automated smart contract security testing.
- Responsive website design.

## Technologies Used

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| Ethereum | Blockchain infrastructure |
| Hardhat 3 | Development, deployment, and testing |
| React | Interactive frontend development |
| Vite | Frontend development and production build |
| Vercel | Public frontend hosting |
| Ethers.js | Blockchain interaction |
| MetaMask | Wallet connection and transaction authorization |
| IPFS | Decentralized document storage |
| Pinata | IPFS file uploading and pinning |
| TypeScript | Smart contract testing and deployment scripts |
| JavaScript | Application functionality |
| HTML5 | Website structure |
| CSS3 | Website styling |
| Mocha | Automated testing |
| Git and GitHub | Version control and collaboration |

## System Architecture

```mermaid
flowchart TD
    A[Authorized Issuer] --> B[React Frontend]
    C[Certificate Verifier] --> B
    B --> D[MetaMask Wallet for issuer transactions]
    B --> P[Public JSON-RPC provider for verification and history]
    P --> F
    B --> E[Ethers.js]
    D --> E
    E --> F[Ethereum Blockchain]
    F --> G[Internship Certificate Smart Contract]
    G --> H[Certificate Issuance]
    G --> I[Certificate Verification]
    G --> J[Certificate Revocation]
    G --> K[Blockchain Events]
    K --> B
    A --> L[Pinata]
    L --> M[IPFS Document Storage]
    M --> N[IPFS Content Identifier]
    N --> B
    B --> O[Keccak-256 Document Hash]
    O --> E
```

## Certificate Data Structure

Each blockchain certificate record contains:

| Field | Description |
|---|---|
| Certificate ID | Unique certificate identification number |
| Document Hash | Keccak-256 hash of the original document |
| IPFS CID | Content identifier of the stored document |
| Issuer | Ethereum wallet address of the authorized issuer |
| Issued At | Blockchain issuance timestamp |
| Validity Status | Active or revoked certificate status |

Personal information such as student names, company names, and internship details is not stored directly in the smart contract.

Only fictional demonstration documents are used on public IPFS. Confidential documents should not be uploaded to public IPFS without appropriate privacy protection.

## Project Structure

```text
internship-certificate-blockchain/
├── contracts/
│   └── InternshipCertificate.sol
├── scripts/
│   ├── deploy.ts
│   ├── interact.ts
│   └── contract-address.txt
├── test/
│   └── InternshipCertificate.ts
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── react-frontend/
│   ├── App.jsx
│   ├── index.html
│   └── style.css
├── screenshots/
├── hardhat.config.ts
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

The React frontend is the primary application. The original HTML and JavaScript frontend is retained as an earlier implementation.

## Installation and Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/tenzin-blip-ai/internship-certificate-blockchain.git
cd internship-certificate-blockchain
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Compile Smart Contracts

```bash
npx hardhat compile
```

### 4. Run Automated Tests

```bash
npx hardhat test
```

### 5. Start the Local Blockchain

```bash
npx hardhat node
```

Keep this terminal running.

### 6. Deploy the Smart Contract

Open another terminal and run:

```bash
npx hardhat run scripts/deploy.ts --network localhost
```

Update the contract address used by the frontend to match the newly deployed contract. In `react-frontend/.env`, set `VITE_CONTRACT_ADDRESS` to that address, `VITE_CHAIN_ID=0x7a69`, `VITE_PUBLIC_RPC_URL=http://127.0.0.1:8545`, and `VITE_DEPLOYMENT_BLOCK` to the contract deployment block. Vite environment variables are public in the built application; never put private keys or secret tokens in them.

### 7. Start the React Application

Open another terminal and run:

```bash
npx vite react-frontend --host 127.0.0.1
```

Open the following address in a browser with MetaMask installed:

http://127.0.0.1:5173/

### 8. Create a Production Build

```bash
npx vite build react-frontend
```

The generated production files are located in:

```text
react-frontend/dist/
```

Windows PowerShell users can use `npm.cmd` and `npx.cmd` instead of `npm` and `npx` when required.

## MetaMask Configuration

Install the MetaMask browser extension and configure the following local development network:

| Setting | Value |
|---|---|
| Network Name | Hardhat Local |
| RPC URL | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Currency Symbol | ETH |

Import the local Hardhat deployment account using its development-only private key.

For the local Hardhat application only, connect MetaMask using a development-only account and approve test certificate issuance or revocation transactions. Do not connect a wallet if a security warning appears.

Never use publicly known Hardhat test accounts on public networks or send real cryptocurrency to them.

## Public Demonstration

1. Open the live website without connecting MetaMask.
2. Verify certificate ID `1` to see a valid certificate.
3. Verify certificate ID `2` to see a revoked certificate.
4. Download the original fictional certificate for ID 1 using its IPFS link and select it under Verify Certificate by Document. The expected result is VALID.
5. Select an unregistered or revoked document. The expected result is INVALID.
6. Click Refresh History to inspect issuance and revocation events.

These are the demonstration records originally observed on December 13, 2026. On December 20 the project owner confirmed all three activity records (two issuances and one revocation) appeared on the updated public website. Records can change if the issuer makes further transactions. RPC-provider availability can affect retrieval; click Refresh History to retry if necessary.

## How to Use

Public verification and history are read-only and do not require MetaMask or transaction fees. The wallet-dependent steps below (1, 2 and 5) are for the local Hardhat development application only. They are disabled on the public website pending review.

### 1. Connect Wallet (Local Development, Issuer Only)

- Open the React application.
- Click Connect MetaMask.
- Approve the wallet connection.
- The application identifies whether the connected wallet is the authorized issuer.

### 2. Issue Certificate (Local Development)

- Prepare a fictional demonstration certificate in PDF format.
- Upload the certificate to public IPFS using Pinata.
- Copy the generated IPFS CID.
- Select the same certificate file in the application.
- The application automatically generates its document hash.
- Enter the IPFS CID.
- Click Issue Certificate.
- Approve the MetaMask transaction.
- Receive the certificate ID and transaction hash.

### 3. Verify Certificate by ID

- Enter the certificate ID.
- Click Verify Certificate.
- Review the document hash, issuer address, IPFS CID, issuance date, and validity status.
- Open the original IPFS certificate using the provided link.

### 4. Verify Certificate by Document

- Upload the certificate document.
- Click Verify Document.
- The application calculates its cryptographic hash.
- The smart contract checks whether the hash matches an active certificate.

A modified document produces a different hash and will not match the original registered document.

### 5. Revoke Certificate (Local Development)

- Connect using the authorized issuer wallet.
- Enter the certificate ID.
- Click Revoke Certificate.
- Approve the transaction in MetaMask.

The certificate remains recorded on the blockchain, but its validity status changes to revoked.

### 6. View Blockchain Activity

The blockchain activity history displays certificate issuance and revocation events retrieved from the smart contract.

Users can review certificate IDs and blockchain transaction hashes. History queries begin at the configured contract deployment block, retrieve logs through the latest block, decode the events and sort them newest-first. Automatic polling was removed to reduce redundant RPC requests.

## Smart Contract Security

The smart contract implements the following security mechanisms:

- Owner-only certificate issuance.
- Owner-only certificate revocation.
- Duplicate document hash prevention.
- Empty document hash rejection.
- Empty IPFS CID rejection.
- Nonexistent certificate validation.
- Repeated revocation prevention.
- Cryptographic document integrity verification.

The current prototype supports a single authorized issuer.

## Automated Testing

The smart contract was tested using Hardhat and Mocha.

| Test Case | Result |
|---|---|
| Successful certificate issuance | Passed |
| Document hash verification | Passed |
| Successful certificate revocation | Passed |
| Nonexistent certificate rejection | Passed |
| Duplicate certificate rejection | Passed |
| Unauthorized issuance rejection | Passed |
| Unauthorized revocation rejection | Passed |
| Empty document hash rejection | Passed |
| Empty IPFS CID rejection | Passed |
| Repeated revocation rejection | Passed |

### Test Summary

- Internship certificate tests: 10 passed.
- Hardhat sample Counter tests: 5 passed.
- Total automated tests: 15 passed.
- Failed tests: 0.

![Security Test Results](screenshots/security-test-results.png)

## Dependency Security Audit

The project dependencies were examined using:

```bash
npm audit
npm audit --omit=dev
```

| Audit Category | Result |
|---|---|
| Initial full dependency audit (before dependency update) | 21 findings |
| Moderate severity | 5 |
| High severity | 16 |
| Critical severity | 0 |
| Most recent production dependency audit (after dependency update) | 0 reported findings |

The initial full audit identified vulnerabilities in development-classified dependencies, including packages associated with Hardhat and Ethers.js. Ethers.js has since been moved into production dependencies and its WebSocket dependency updated; see the regression testing section for follow-up results.

Several findings had no available automatic fix. Forced dependency upgrades were avoided to prevent breaking the existing development environment.

The production-only audit excludes development-classified dependencies and does not independently establish that the compiled frontend is vulnerability-free.

These findings remain a known limitation of the academic prototype.

![Dependency Audit](screenshots/dependency-audit.png)

## Application Screenshots

The wallet connection, issuance and revocation screenshots show earlier test runs. They are historical evidence, not an indication that public wallet operations are currently enabled.

### 1. React and MetaMask Wallet Connection

![Wallet Connection](screenshots/react-wallet-connected.png..png)

### 2. Successful Certificate Issuance

![Certificate Issuance](screenshots/react-issue-success.png)

### 3. Certificate Verification by ID

![Certificate Verification](screenshots/react-verify-success.png)

### 4. Document Hash Verification

![Document Verification](screenshots/react-document-verified.png)

### 5. Original Certificate Retrieved from IPFS

![IPFS Certificate](screenshots/react-ipfs-original.png)

### 6. Certificate Revocation

![Revocation Verification](screenshots/document-revocation-verification.png)

### 7. Blockchain Activity History

![Blockchain History](screenshots/react-blockchain-history.png)

### 8. Public Verification Evidence

![Valid Certificate](screenshots/public-verification-valid.png)

![Revoked Certificate](screenshots/public-verification-revoked.png)

![Valid Document](screenshots/public-document-valid.png)

![Invalid Document](screenshots/public-document-invalid.png)

![Public Blockchain History](screenshots/public-blockchain-history.png)

## Deployment Status

| Component | Status |
|---|---|
| Smart contract development | Completed |
| Local Hardhat deployment | Completed |
| Automated smart contract testing | Completed |
| MetaMask integration | Implemented; public wallet operations disabled pending review |
| IPFS integration | Completed |
| React frontend | Completed |
| Document hash verification | Completed |
| Blockchain activity history | Updated; records confirmed by project owner, subject to RPC availability |
| React production build | Completed |
| Dependency security audit | Completed with unresolved findings |
| Sepolia testnet deployment | Completed |
| Public smart contract verification | Completed (see evidence below) |
| Public website hosting | Completed (Vercel; read-only public verification mode) |

### Local Network

- Network: Hardhat Local
- Chain ID: 31337
- RPC URL: http://127.0.0.1:8545

The local contract address is recorded in `scripts/contract-address.txt`.

Local blockchain records may reset when the Hardhat node is restarted.

### Public Testnet

- Network: Ethereum Sepolia
- Chain ID: 11155111
- Block explorer: https://sepolia.etherscan.io/
- Contract address: 0x912a48648630E7FC2f43B4CdbE1AAaD1CEF348fE
- Live application URL: https://internship-certificate-blockchain.vercel.app

![Sepolia Deployment](screenshots/sepolia-deployment.png)

![Contract Verification](screenshots/sepolia-contract-verification.png)

## Limitations

- MetaMask displayed a phishing or wallet-draining warning during public-site testing. Its cause has not been established. Public wallet operations are disabled; a [manual review request](https://github.com/MetaMask/eth-phishing-detect/issues/324584) has been submitted and is open. Do not bypass the warning, connect a wallet or approve transactions on the flagged public site; use wallet-free verification for the demonstration.
- Public verification depends on the availability of the configured RPC provider.

- The current system supports a single authorized issuer.
- IPFS documents are uploaded manually through Pinata.
- Public IPFS is unsuitable for unprotected confidential documents.
- The issuer must ensure the uploaded document corresponds to the registered IPFS CID.
- Development dependency vulnerabilities remain unresolved.
- The system is an academic prototype and has not undergone an independent professional security audit.

## Dependency Security and Regression Testing

### Security Improvements

- Moved Ethers.js into production dependencies.
- Pinned Ethers.js to version 6.17.0.
- Updated the WebSocket dependency (ws) to 8.23.2.
- Avoided breaking dependency downgrades.

### Validation Results

- Production dependency audit: 0 reported vulnerabilities.
- Automated tests: 15 passed, including 10 certificate-specific tests.
- React production build: Successful.
- Valid certificate verification: Passed.
- Revoked certificate verification: Passed.
- Blockchain activity history: three records confirmed by the project owner on the live site after the history fix; intermittent RPC retrieval errors may still occur in other browsers or networks.

### Testing Evidence

- [Production Dependency Audit](screenshots/production-dependency-audit.png)
- [Regression Tests](screenshots/security-regression-test.png)
- [Frontend Build](screenshots/security-frontend-build.png)
- [Valid Certificate](screenshots/regression-valid-certificate.png)
- [Revoked Certificate](screenshots/regression-revoked-certificate.png)
- [Issuance History](screenshots/regression-issuance-history.png)
- [Revocation History](screenshots/regression-revocation-history.png)

### Known Security Limitations

- 18 development dependency vulnerabilities remain.
- The MetaMask security warning remains unresolved; public wallet operations are disabled and the review request is open.
- Users should not bypass wallet security warnings.
- No independent security audit has been conducted.
- This project is an educational testnet prototype.

## Future Improvements

- Multiple authorized issuers.
- QR code certificate verification.
- Automated and secure IPFS uploading.
- Encrypted certificate storage.
- Advanced certificate management dashboard.
- Improved dependency security.
- Additional integration and frontend testing.
- Institutional certificate issuer authentication.

## Conclusion

The Blockchain-Based Internship Certificate System demonstrates how Ethereum smart contracts, React, MetaMask, and IPFS can work together to improve certificate integrity and verification.

By combining cryptographic document hashing, authorized issuance, decentralized document storage, and transparent blockchain records, the project provides a functional academic prototype for internship certificate management.

## Repository

GitHub: https://github.com/tenzin-blip-ai/internship-certificate-blockchain

Developed as an academic blockchain project.

## Project Documentation

- [Beginner-Friendly User Guide](docs/USER-GUIDE.md) - Sabita
- [Frontend Testing Report](docs/FRONTEND-TESTING.md) - Sudhir
- [Smart Contract Testing Report](docs/BRINDA_SMART_CONTRACT_TESTING_REPORT.md) - Brinda

