# Blockchain-Based Internship Certificate System

## Project Overview

A decentralized internship certificate management system developed using Ethereum blockchain technology and Solidity smart contracts.

The system allows authorized issuers to issue, verify, and revoke internship certificates through a web-based interface.

## Project Objectives

- Prevent unauthorized certificate issuance.
- Reduce certificate fraud.
- Provide transparent certificate verification.
- Maintain certificate records on the blockchain.
- Simplify internship certificate management.

## Key Features

- Internship certificate issuance
- Unique certificate identification numbers
- Certificate verification
- Certificate revocation
- Owner-based access control
- Blockchain-based record storage
- User-friendly web interface
- Automated smart contract testing

## Technologies Used

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| Ethereum | Blockchain technology |
| Hardhat 3 | Development and testing |
| Ethers.js | Blockchain interaction |
| TypeScript | Testing and deployment |
| HTML5 | Website structure |
| CSS3 | Website design |
| JavaScript | Website functionality |
| Git and GitHub | Version control |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[Web Interface]
    B --> C[JavaScript and Ethers.js]
    C --> D[Local Ethereum Blockchain]
    D --> E[Internship Certificate Smart Contract]
    E --> F[Issue Certificate]
    E --> G[Verify Certificate]
    E --> H[Revoke Certificate]
```

## Certificate Information

Each certificate contains:

- Certificate ID
- Student name
- Company name
- Internship position
- Completion date
- Validity status

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/tenzin-blip-ai/internship-certificate-blockchain.git
cd internship-certificate-blockchain
```

### 2. Install dependencies

```bash
npm install
```

### 3. Compile smart contracts

```bash
npx hardhat compile
```

### 4. Run automated tests

```bash
npx hardhat test
```

### 5. Start the local blockchain

```bash
npx hardhat node
```

Keep this terminal running.

### 6. Deploy the smart contract

Open a second terminal.

```bash
npx hardhat run scripts/deploy.ts --network localhost
```

Update the saved contract address and any address used by the frontend if necessary.

### 7. Start the website

Open another terminal.

```bash
npx http-server . -p 8080 -a 127.0.0.1
```

Open the following address in your browser:

http://127.0.0.1:8080/frontend/

Windows PowerShell users can use npx.cmd instead of npx if required.

## How to Use

### Issue Certificate

Enter the student name, company name, internship position, and completion date. Click Issue Certificate to create a blockchain record.

### Verify Certificate

Enter the certificate ID and click Verify Certificate to retrieve the certificate information and validity status.

### Revoke Certificate

An authorized issuer can enter a certificate ID and revoke its validity. The certificate record remains available for verification.

## Testing Results

All 8 automated tests passed during local development.

The internship certificate tests covered:

- Successful certificate issuance
- Successful certificate revocation
- Rejection of nonexistent certificates

The remaining five tests belong to the Hardhat sample Counter contract.

## Current Deployment

The application currently operates on a local Hardhat blockchain.

It is an academic prototype and is not yet deployed to a public Ethereum network.

Local blockchain records may reset when the node is restarted.

## Future Improvements

- Public Ethereum testnet deployment
- QR code certificate verification
- PDF certificate hashing
- Multiple authorized issuers
- Certificate management dashboard
- Transaction history
- Additional security testing

## Conclusion

This project demonstrates how blockchain technology can improve the transparency and reliability of internship certificate management through smart contracts.

## Developer

GitHub: tenzin-blip-ai

Developed as an academic blockchain project.
## Application Screenshots

### 1. Website Interface
![Website Interface](screenshots/website.png)

### 2. Successful Certificate Issuance
![Certificate Issuance](screenshots/issue-certificate.png)

### 3. Valid Certificate Verification
![Valid Certificate](screenshots/valid-certificate.png)

### 4. Revoked Certificate Verification
![Revoked Certificate](screenshots/revoked-certificate.png)
## Automated Testing

The smart contract was tested using Hardhat and Mocha.

### Internship Certificate Test Results

| Test Case | Result |
|---|---|
| Issue a certificate | Passed |
| Revoke a certificate | Passed |
| Reject a nonexistent certificate | Passed |

All 3 internship certificate tests passed successfully.
Including Hardhat's 5 sample Counter tests, the total
was 8 passing tests with zero failures.

### Test Execution Screenshot

![Automated Test Results](screenshots/test-results.png)
## MetaMask Integration

The application integrates MetaMask to authorize
blockchain transactions through a connected wallet.

### Features

- MetaMask wallet connection
- Hardhat Local network integration
- Wallet-based transaction authorization
- Owner-only certificate issuance and revocation
- Blockchain transaction confirmation

### Successful MetaMask Transaction

![MetaMask Transaction](screenshots/metamask-success.png)

### MetaMask Configuration

1. Install the MetaMask browser extension.
2. Start the Hardhat local blockchain.
3. Add a custom network in MetaMask:

   - Network Name: Hardhat Local
   - RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency Symbol: ETH

4. Import the Hardhat deployment account
   using its local test private key.
5. Open the application in your browser.
6. Connect MetaMask using the imported account.
7. Approve transactions to issue or revoke
   certificates.

Note: This project uses a local blockchain
and test ETH. No real cryptocurrency is required.
Never use Hardhat test accounts on live networks.