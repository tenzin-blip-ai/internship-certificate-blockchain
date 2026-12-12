import { ethers } from "../node_modules/ethers/dist/ethers.min.js";

if (!window.ethereum) {
    alert("Please install MetaMask.");
    throw new Error("MetaMask not found");
}

await window.ethereum.request({
    method: "eth_requestAccounts"
});

await window.ethereum.request({
    method: "wallet_switchEthereumChain",
    params: [{ chainId: "0x7a69" }]
});

const provider = new ethers.BrowserProvider(window.ethereum);

const address = (
    await fetch("../scripts/contract-address.txt")
    .then(response => response.text())
).trim();

const abi = [
    "function issueCertificate(string, string, string, string)",
    "function verifyCertificate(uint256) view returns (tuple(uint256, string, string, string, string, bool))",
    "function revokeCertificate(uint256)",
    "function certificateCount() view returns (uint256)"
];

const signer = await provider.getSigner(0);

const contract = new ethers.Contract(
    address, abi, signer
);

const get = (id) => document.getElementById(id);

// Issue Certificate
get("issueBtn").onclick = async () => {
    try {
        const name = get("studentName").value.trim();
        const company = get("companyName").value.trim();
        const role = get("internshipRole").value.trim();
        const date = get("completionDate").value;

        if (!name || !company || !role || !date) {
            get("issueResult").textContent =
                "Please fill in all fields.";
            return;
        }

        const tx = await contract.issueCertificate(
            name, company, role, date
        );

        await tx.wait();

        const id = await contract.certificateCount();

        get("issueResult").textContent =
            "Certificate issued successfully! ID: " + id;

    } catch (error) {
        get("issueResult").textContent =
            "Error: " + (error.shortMessage || error.message);
    }
};

// Verify Certificate
get("verifyBtn").onclick = async () => {
    try {
        const id = get("certificateId").value;
        const cert = await contract.verifyCertificate(id);

        const result = get("verifyResult");
        result.replaceChildren();

        const details = [
            "Certificate ID: " + cert[0],
            "Student: " + cert[1],
            "Company: " + cert[2],
            "Position: " + cert[3],
            "Completion Date: " + cert[4],
            "Status: " + (cert[5] ? "VALID" : "REVOKED")
        ];

        for (const detail of details) {
            const p = document.createElement("p");
            p.textContent = detail;
            result.appendChild(p);
        }

        result.style.color = cert[5] ? "green" : "red";

    } catch (error) {
        get("verifyResult").textContent =
            "Unable to verify certificate.";
    }
};

// Revoke Certificate
get("revokeBtn").onclick = async () => {
    try {
        const id = get("revokeId").value;

        const tx = await contract.revokeCertificate(id);
        await tx.wait();

        get("revokeResult").textContent =
            "Certificate revoked successfully!";

    } catch (error) {
        get("revokeResult").textContent =
            "Error: " + (error.shortMessage || error.message);
    }
};