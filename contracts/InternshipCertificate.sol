// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract InternshipCertificate {

    address public owner;
    uint256 public certificateCount;

    struct Certificate {
        uint256 id;
        bytes32 documentHash;
        string ipfsCID;
        address issuer;
        uint256 issuedAt;
        bool isValid;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(bytes32 => uint256) public hashToCertificate;

    event CertificateIssued(
        uint256 indexed id,
        bytes32 indexed documentHash,
        address indexed issuer
    );

    event CertificateRevoked(uint256 indexed id);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Unauthorized access");
        _;
    }

    function issueCertificate(
        bytes32 documentHash,
        string memory ipfsCID
    ) public onlyOwner {

        require(
            documentHash != bytes32(0),
            "Invalid document hash"
        );

        require(
            bytes(ipfsCID).length > 0,
            "IPFS CID is required"
        );

        require(
            hashToCertificate[documentHash] == 0,
            "Certificate already exists"
        );

        certificateCount++;

        certificates[certificateCount] = Certificate(
            certificateCount,
            documentHash,
            ipfsCID,
            msg.sender,
            block.timestamp,
            true
        );

        hashToCertificate[documentHash] = certificateCount;

        emit CertificateIssued(
            certificateCount,
            documentHash,
            msg.sender
        );
    }

    function verifyCertificate(uint256 id)
        public view returns (Certificate memory)
    {
        require(
            id > 0 && id <= certificateCount,
            "Certificate does not exist"
        );

        return certificates[id];
    }

    function verifyByHash(bytes32 documentHash)
        public view returns (bool)
    {
        uint256 id = hashToCertificate[documentHash];

        return id != 0 && certificates[id].isValid;
    }

    function revokeCertificate(uint256 id)
        public onlyOwner
    {
        require(
            id > 0 && id <= certificateCount,
            "Certificate does not exist"
        );

        require(
            certificates[id].isValid,
            "Certificate already revoked"
        );

        certificates[id].isValid = false;

        emit CertificateRevoked(id);
    }
}
