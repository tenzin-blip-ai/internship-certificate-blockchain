# Blockchain Smart Contract Testing Report

**Project:** Internship Certificate Blockchain  
**Tester:** Brinda  
**Testing Tool:** Hardhat  
**Solidity Version:** 0.8.39

## 1. Purpose of Testing
The purpose of testing was to check whether the blockchain smart contract works correctly, protects certificate records, and prevents unauthorized actions.

## 2. Certificate Issuance Testing
Tested whether a certificate can be successfully issued. The contract also prevents duplicate certificates.

**Result: Passed**

## 3. Certificate Verification Testing
Tested whether a certificate can be verified using its document hash and whether nonexistent certificates are rejected.

**Result: Passed**

## 4. Certificate Revocation Testing
Tested whether certificates can be revoked and whether repeated revocation is prevented.

**Result: Passed**

## 5. Unauthorized Access Testing
Tested whether unauthorized users are prevented from issuing and revoking certificates.

**Result: Passed**

## 6. Duplicate Certificate Prevention
Tested whether the contract rejects duplicate certificate records.

**Result: Passed**

## 7. Test Results

- Solidity tests: 3 passed
- Mocha tests: 12 passed
- Total tests: 15
- Passed: 15
- Failed: 0

## 8. Conclusion
All 15 automated tests passed successfully. The smart contract correctly handled certificate issuance, verification, revocation, duplicate prevention, and unauthorized access checks. The testing results indicate that the tested functions are working as expected.
