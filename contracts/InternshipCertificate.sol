
 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract InternshipCertificate {

    address public owner;
    uint256 public certificateCount;

    struct Certificate {
        uint256 id;
        string studentName;
        string companyName;
        string internshipRole;
        string completionDate;
        bool isValid;
    }

    mapping(uint256 => Certificate) public certificates;

    event CertificateIssued(uint256 indexed id, string studentName);
    event CertificateRevoked(uint256 indexed id);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized access");
        _;
    }

    function issueCertificate(
        string memory studentName,
        string memory companyName,
        string memory internshipRole,
        string memory completionDate
    ) public onlyOwner {

        certificateCount++;

        certificates[certificateCount] = Certificate(
            certificateCount,
            studentName,
            companyName,
            internshipRole,
            completionDate,
            true
        );

        emit CertificateIssued(certificateCount, studentName);
    }

    function verifyCertificate(uint256 id)
        public view returns (Certificate memory)
    {
        require(id > 0 && id <= certificateCount,
            "Certificate does not exist");

        return certificates[id];
    }

    function revokeCertificate(uint256 id) public onlyOwner {
        require(id > 0 && id <= certificateCount,
            "Certificate does not exist");

        certificates[id].isValid = false;

        emit CertificateRevoked(id);
    }
}
