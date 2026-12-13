import { ethers } from "../node_modules/ethers/dist/ethers.min.js";

const get = (id) => document.getElementById(id);

let provider;
let signer;
let contract;
let readContract;

const abi = [
    "function owner() view returns (address)",
    "function issueCertificate(bytes32, string)",
    "function verifyCertificate(uint256) view returns (tuple(uint256 id, bytes32 documentHash, string ipfsCID, address issuer, uint256 issuedAt, bool isValid))",
    "function verifyByHash(bytes32) view returns (bool)",
    "function revokeCertificate(uint256)",
    "function certificateCount() view returns (uint256)",
    "function hashToCertificate(bytes32) view returns (uint256)",
    "event CertificateIssued(uint256 indexed id, bytes32 indexed documentHash, address indexed issuer)",
    "event CertificateRevoked(uint256 indexed id)"
];

function show(id, message, type = "") {
    const element = get(id);
    if (element) {
        element.textContent = message;
        element.className = type;
    }
}

function errorMessage(error) {
    return error.reason || error.shortMessage || error.message;
}

async function connectWallet() {
    try {
        if (!window.ethereum) {
            throw new Error("Please install MetaMask.");
        }

        await window.ethereum.request({
            method: "eth_requestAccounts"
        });

        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x7a69" }]
        });

        provider = new ethers.BrowserProvider(window.ethereum);
        signer = await provider.getSigner();

        const response = await fetch(
            "../scripts/contract-address.txt"
        );

        if (!response.ok) {
            throw new Error("Contract address not found.");
        }

        const address = (await response.text()).trim();

        if (await provider.getCode(address) === "0x") {
            throw new Error("Smart contract is not deployed.");
        }

        contract = new ethers.Contract(address, abi, signer);
        readContract = new ethers.Contract(address, abi, provider);

        const account = await signer.getAddress();
        const owner = await contract.owner();

        const role = account.toLowerCase() === owner.toLowerCase()
            ? "Authorized Issuer"
            : "Verifier";

        show(
            "walletStatus",
            "Connected: " + account + " | " + role,
            "success"
        );

        await loadHistory();

    } catch (error) {
        contract = null;
        readContract = null;
        show("walletStatus", errorMessage(error), "error");
    }
}

async function hashFile(file) {
    const buffer = await file.arrayBuffer();
    return ethers.keccak256(new Uint8Array(buffer));
}

function requireConnection() {
    if (!contract) {
        throw new Error("Please connect MetaMask first.");
    }
}

async function requireOwner() {
    requireConnection();

    const account = await signer.getAddress();
    const owner = await contract.owner();

    if (account.toLowerCase() !== owner.toLowerCase()) {
        throw new Error("Unauthorized access");
    }
}

// Connect wallet
get("connectWallet").onclick = connectWallet;

// Issue certificate
get("issueBtn").onclick = async () => {
    const button = get("issueBtn");

    try {
        await requireOwner();

        const file = get("certificateFile").files[0];
        const cid = get("ipfsCID").value.trim();

        if (!file || !cid) {
            throw new Error(
                "Please select a document and enter its IPFS CID."
            );
        }

        button.disabled = true;

        const hash = await hashFile(file);

        if (get("documentHash")) {
            get("documentHash").value = hash;
        }

        show(
            "issueResult",
            "Waiting for MetaMask confirmation...",
            "pending"
        );

        const tx = await contract.issueCertificate(hash, cid);

        show(
            "issueResult",
            "Transaction pending...",
            "pending"
        );

        await tx.wait();

        const id = await contract.hashToCertificate(hash);

        show(
            "issueResult",
            "Certificate issued successfully! ID: " + id +
            " | Transaction: " + tx.hash,
            "success"
        );

        await loadHistory();

    } catch (error) {
        show("issueResult", errorMessage(error), "error");
    } finally {
        button.disabled = false;
    }
};

// Verify certificate by ID
get("verifyBtn").onclick = async () => {
    try {
        requireConnection();

        const id = get("certificateId").value;

        if (!/^[1-9]\d*$/.test(id)) {
            throw new Error("Enter a valid certificate ID.");
        }

        const cert = await readContract.verifyCertificate(id);
        const result = get("verifyResult");

        result.replaceChildren();

        const details = [
            "Certificate ID: " + cert.id,
            "Document Hash: " + cert.documentHash,
            "IPFS CID: " + cert.ipfsCID,
            "Issuer: " + cert.issuer,
            "Issued At: " + new Date(
                Number(cert.issuedAt) * 1000
            ).toLocaleString(),
            "Status: " + (cert.isValid ? "VALID" : "REVOKED")
        ];

        for (const detail of details) {
            const p = document.createElement("p");
            p.textContent = detail;
            result.appendChild(p);
        }

        result.className = cert.isValid ? "success" : "error";

    } catch (error) {
        show("verifyResult", errorMessage(error), "error");
    }
};

// Verify certificate by document hash
get("verifyHashBtn").onclick = async () => {
    try {
        requireConnection();

        const file = get("verifyFile").files[0];

        if (!file) {
            throw new Error("Please select a certificate document.");
        }

        const hash = await hashFile(file);
        const valid = await readContract.verifyByHash(hash);

        show(
            "hashResult",
            valid
                ? "VALID: Document matches an active blockchain certificate."
                : "INVALID: Document is unregistered or revoked.",
            valid ? "success" : "error"
        );

    } catch (error) {
        show("hashResult", errorMessage(error), "error");
    }
};

// Revoke certificate
get("revokeBtn").onclick = async () => {
    const button = get("revokeBtn");

    try {
        await requireOwner();

        const id = get("revokeId").value;

        if (!/^[1-9]\d*$/.test(id)) {
            throw new Error("Enter a valid certificate ID.");
        }

        button.disabled = true;

        show(
            "revokeResult",
            "Waiting for MetaMask confirmation...",
            "pending"
        );

        const tx = await contract.revokeCertificate(id);

        show(
            "revokeResult",
            "Transaction pending...",
            "pending"
        );

        await tx.wait();

        show(
            "revokeResult",
            "Certificate revoked successfully!",
            "success"
        );

        await loadHistory();

    } catch (error) {
        show("revokeResult", errorMessage(error), "error");
    } finally {
        button.disabled = false;
    }
};

// Blockchain event history
async function loadHistory() {
    try {
        requireConnection();

        const issued = await readContract.queryFilter(
            readContract.filters.CertificateIssued(),
            0,
            "latest"
        );

        const revoked = await readContract.queryFilter(
            readContract.filters.CertificateRevoked(),
            0,
            "latest"
        );

        const events = [
            ...issued.map(event => ({
                event,
                type: "Certificate Issued"
            })),
            ...revoked.map(event => ({
                event,
                type: "Certificate Revoked"
            }))
        ];

        events.sort((a, b) =>
            b.event.blockNumber - a.event.blockNumber ||
            b.event.index - a.event.index
        );

        const history = get("eventHistory");
        history.replaceChildren();

        if (events.length === 0) {
            history.textContent = "No transactions yet.";
            return;
        }

        for (const item of events) {
            const div = document.createElement("div");

            div.className = "event-item";

            div.textContent =
                item.type +
                " | Certificate ID: " + item.event.args[0] +
                " | Block: " + item.event.blockNumber +
                " | Transaction: " + item.event.transactionHash;

            history.appendChild(div);
        }

    } catch (error) {
        show("eventHistory", errorMessage(error), "error");
    }
}

get("refreshHistory").onclick = loadHistory;

if (window.ethereum) {
    window.ethereum.on("accountsChanged", () => {
        window.location.reload();
    });

    window.ethereum.on("chainChanged", () => {
        window.location.reload();
    });
}