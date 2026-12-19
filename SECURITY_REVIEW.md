# Security Review: Blockchain-Based Internship Certificate System

**Date of review:** 13 December 2026
**Repository:** https://github.com/tenzin-blip-ai/internship-certificate-blockchain
**Network:** Ethereum Sepolia testnet (chain ID 11155111)
**Contract address:** `0x912a48648630E7FC2f43B4CdbE1AAaD1CEF348fE`

## 1. Scope and method

This is a manual, read-only review of:

- `README.md`
- `contracts/InternshipCertificate.sol`
- `test/InternshipCertificate.ts`
- `package.json`, `hardhat.config.ts` and the relevant parts of `react-frontend/App.jsx`
- Three security screenshots: `security-test-results.png`, `dependency-audit.png` and `sepolia-contract-verification.png`

**Not covered:** the other screenshots were not individually reviewed. The tests, `npm audit` and static analysis tools (for example Slither) were not re-run. Findings come from reading the code and the evidence the repository provides. This is not a substitute for an independent professional audit.

## 2. Summary

For an academic prototype, the smart contract is small and sound. Access control is correct, input validation is sensible, and no exploitable bug was found. The README is unusually honest about its limitations.

The main weaknesses are not in the Solidity logic. They are:

1. Trust rests on a single wallet key.
2. The privacy model is weaker than "no personal data on-chain" suggests, because the CID links to a public document.
3. Some security evidence (the dependency audit and the contract verification screenshot) is easy to misread.

## 3. Security features

### 3.1 Only the authorized issuer can issue and revoke

**How it works.** The constructor stores the deployer as `owner` (line 30). The `onlyOwner` modifier (lines 33-36) reverts any other caller with `"Unauthorized access"`, and it is applied to both `issueCertificate` and `revokeCertificate`. Two automated tests confirm that a non-owner account is rejected for each action.

**Limits.**

- The check is on a wallet address, not on a real-world organization. Verifiers must separately confirm that the address belongs to the issuing company.
- The frontend also compares the connected wallet to `owner()` (`App.jsx` lines 110-113). That is a UI convenience only. The contract is the real enforcement point.

### 3.2 Document hashing detects modified certificates

**How it works.** The browser computes `keccak256` over the file's bytes (`App.jsx` lines 77-78). The issuer registers that 32-byte hash on-chain. To verify, the app hashes the uploaded file and calls `verifyByHash`, which looks it up in the `hashToCertificate` mapping. Changing any byte produces a different hash, so a modified file is not found.

**Limits.**

- It proves only that a file is byte-for-byte the one the issuer registered. It does not prove the content is true.
- Matching is exact. Re-saving or re-exporting a genuine PDF changes its bytes and can cause a false "invalid" result.
- The hash is computed by the website's JavaScript, so users must trust the site they are using.

### 3.3 Duplicate registration is prevented

**How it works.** Lines 53-56 require `hashToCertificate[documentHash] == 0`. This is reliable because `certificateCount` is incremented before the new record is stored, so real IDs start at 1 and 0 means "not registered". The test "Should prevent duplicate certificates" confirms the revert message `"Certificate already exists"`.

**Limits.**

- Only byte-identical files are blocked. Two slightly different PDFs for the same student get different hashes and are both accepted.
- A revoked certificate's hash stays in the mapping, so that exact file can never be registered again.

### 3.4 Revoked certificates are no longer valid

**How it works.** `revokeCertificate` sets `isValid = false` (line 110) and emits `CertificateRevoked`. After that, `verifyByHash` returns false, and `verifyCertificate` returns the record with `isValid` false (shown as "REVOKED" in the UI). The record is not deleted, which preserves the audit trail. Tests cover this behaviour and the rejection of a second revocation.

**Limits.**

- Revocation only helps when someone checks on-chain. An offline copy of the PDF still looks genuine.
- It is permanent. There is no un-revoke, and no reason or revocation timestamp is stored.
- `verifyByHash` returns only a boolean, so "revoked" and "never registered" are indistinguishable when verifying by document.

### 3.5 Personal information is not stored directly on-chain

**How it works.** The `Certificate` struct holds only an ID, a document hash, an IPFS CID, the issuer address, a timestamp and a validity flag. No names or internship details are in the contract.

**Limits.** This is accurate but incomplete. The CID is public on-chain and points to a PDF on public IPFS, and that PDF contains the personal details. Anyone who reads the CID can open the document, and neither the chain nor IPFS can practically be erased. The README correctly restricts the demo to fictional documents.

## 4. Findings and recommendations

| # | Finding | Severity | Recommendation |
|---|---------|----------|----------------|
| 1 | MetaMask displayed a phishing or wallet-draining warning on the public site; cause unknown (README). | **High** (trust and safety) | Investigate the cause. Use a custom domain, request a review from MetaMask's phishing list, and keep wallet-free verification until resolved. |
| 2 | Single externally owned account as owner, with no `transferOwnership`, multisig or pause. Key theft allows fake issuance and revocation. Key loss freezes the system. | **High** for real use, Medium for a demo | Add two-step ownership transfer (for example OpenZeppelin `Ownable2Step`) and use a multisig. |
| 3 | The CID links to a public IPFS document containing personal data, so it is effectively permanent and public. | **High** for real data | Encrypt documents before upload or store them off-chain with access control, keeping only the hash on-chain. |
| 4 | `ethers` and `vite` are in `devDependencies`, yet `App.jsx` imports `ethers` and the app is built with Vite. The "0 findings" result from `npm audit --omit=dev` therefore skips code that ships. | Medium | Move `ethers` to `dependencies` and re-run the audit. Update or pin Hardhat and related packages to address the 21 findings (16 high) in the full audit. |
| 5 | The CID is not bound to the hash on-chain, so the issuer can register a mismatched CID (acknowledged in the README). | Medium | Have the frontend fetch the file from the CID and compare its hash before issuing and when displaying "valid". |
| 6 | `verifyByHash` returns only `bool`. | Medium (usability and security semantics) | Return a status such as `NotFound`, `Valid` or `Revoked`. |
| 7 | Revocation is irreversible and stores no reason or timestamp. | Low to Medium | Document it as intentional, or add a `revokedAt` field and a reason. |
| 8 | Public verification relies on one configured RPC provider. An outage stops verification, and a dishonest provider could return false data. | Medium | Use multiple providers with fallback and suggest cross-checking on Etherscan. |
| 9 | Certificates are bearer documents. Nothing ties them to a holder, and there is no expiry. | Low to Medium | Consider a holder identifier (privacy-preserving) or an expiry date if the use case needs it. |
| 10 | Code quality: the `issuer` field is always the owner, `string memory` could be `calldata`, revert strings could be custom errors, and the pragma is floating (`^0.8.28`, while Hardhat pins 0.8.39). | Low | Tidy as part of the next revision. |

## 5. Testing and evidence review

**What is supported.**

- `security-test-results.png` shows 15 tests passing (3 Solidity, 12 Mocha). This matches the README: 10 certificate tests plus the Counter samples.
- The 10 certificate tests cover issuance, hash verification, revocation, nonexistent certificates, duplicates, unauthorized issuance and revocation, empty hash, empty CID and repeated revocation.

**Gaps and points to correct.**

- **Test depth.** There are no tests for emitted events or their arguments, `verifyByHash` on an unregistered hash, ID `0`, revoke-then-reissue, or multiple sequential issuances. The only fuzz test targets the sample `Counter` contract, not the certificate contract. No coverage report or static analysis result is included.
- **Deprecated API.** The screenshot shows a warning that `hre.network.connect()` is deprecated. That call is used in `test/InternshipCertificate.ts`, `scripts/deploy.ts` and `scripts/interact.ts`. It should be replaced with `network.create()` or `network.getOrCreate()`.
- **Test run state.** In the screenshot, `InternshipCertificate.sol` and the test file are marked as modified (uncommitted). Re-running the tests on the final committed code and recapturing the screenshot would remove any doubt.
- **Dependency audit.** `dependency-audit.png` confirms 21 findings (5 moderate, 16 high) in the full audit and 0 with `--omit=dev`. See finding 4 for why the second number should not be read as "the app is clean".
- **Contract verification.** `sepolia-contract-verification.png` shows Etherscan's "Successfully generated matching Bytecode and ABI" message, which appears before publishing is completed. The README says verification is complete, so a screenshot of the verified source on the contract's Etherscan page would support that claim.

## 6. Limitations stated in the README, with risks and improvements

| Limitation | Risk | Improvement |
|------------|------|-------------|
| MetaMask phishing warning | Users may refuse to connect, and the cause may be a real problem rather than only a new-domain flag. | Investigate, use a custom domain, request a review, and keep wallet-free verification meanwhile. |
| Depends on the configured RPC provider | An outage blocks verification, and an untrustworthy provider could return false answers. | Multiple providers with fallback, plus an Etherscan cross-check. |
| Single authorized issuer | One organization only, and one key is a single point of failure. | Multiple issuers with roles, ownership transfer, multisig. |
| Manual IPFS upload through Pinata | The wrong CID may be pasted, and availability depends on Pinata keeping the file pinned. | Automate the upload, compute the hash from the same file, and pin with more than one service. |
| Public IPFS unsuitable for confidential documents | Personal data becomes public and effectively permanent. | Encrypt before upload or use access-controlled storage. |
| Issuer must ensure the file matches the CID | The contract cannot check it. | Hash-from-CID check in the frontend. |
| Unresolved development dependency vulnerabilities | Risk is mainly to the developer's environment. | Update or pin packages, re-audit, and classify `ethers` correctly. |
| No independent professional audit | Flaws that unit tests miss may remain. | Static analysis, broader tests and fuzzing, then a professional audit before real use. |

Two further limits are not listed in the README. The system runs on a testnet, and testnets are not permanent. Certificates also cannot be tied to their holder.

## 7. Conclusion

The contract does what the README claims. Only the owner can issue or revoke, duplicate hashes are rejected, revocation works, and modified files fail verification. It is a good demonstration of the approach.

Before real use, address the following, roughly in this order:

1. The MetaMask warning.
2. Owner key management (ownership transfer and multisig).
3. The privacy problem of public IPFS documents.
4. The dependency classification and audit.
5. A clearer verification result that distinguishes revoked from unregistered.
6. Broader testing and an independent audit.

## 8. Follow-up (20 December 2026)

This is an update to the dated review above, not a new independent audit.

- Finding 1: Public frontend wallet connection and issuer transactions have been disabled. Local Hardhat development remains available. A [manual MetaMask classification review](https://github.com/MetaMask/eth-phishing-detect/issues/324584) has been requested; the warning is not resolved.
- Finding 4: Ethers.js is now a production dependency pinned to 6.17.0, and its `ws` dependency is overridden to 8.23.2. The recorded production dependency audit reports zero findings; development dependency findings remain, and the audit is not a guarantee of frontend security.
- Finding 8: History retrieval now uses the configured deployment block and a single log query, with duplicate-request protection and no periodic polling. The project owner confirmed three live events. Intermittent provider or browser-dependent errors remain possible.
- Latest recorded local regression results: 15 passing tests (10 certificate-specific, five Counter sample tests), successful Vite production build, zero production dependency audit findings. No new tests or independent security audit were performed as part of this documentation update.
