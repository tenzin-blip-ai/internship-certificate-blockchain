import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ethers } from "ethers";
import contractAddress from "../scripts/contract-address.txt?raw";
import "./style.css";

const ADDRESS = (
    import.meta.env.VITE_CONTRACT_ADDRESS || contractAddress
).trim();

const CHAIN_ID =
    import.meta.env.VITE_CHAIN_ID || "0x7a69";

const ABI = [
    "function owner() view returns (address)",
    "function issueCertificate(bytes32, string)",
    "function verifyCertificate(uint256) view returns (tuple(uint256 id, bytes32 documentHash, string ipfsCID, address issuer, uint256 issuedAt, bool isValid))",
    "function verifyByHash(bytes32) view returns (bool)",
    "function revokeCertificate(uint256)",
    "function hashToCertificate(bytes32) view returns (uint256)",
    "event CertificateIssued(uint256 indexed id, bytes32 indexed documentHash, address indexed issuer)",
    "event CertificateRevoked(uint256 indexed id)"
];

const RPC_URL = import.meta.env.VITE_PUBLIC_RPC_URL || (
    Number(CHAIN_ID) === 11155111
        ? "https://ethereum-sepolia-rpc.publicnode.com"
        : "http://127.0.0.1:8545"
);

const WALLET_WRITES_ENABLED = Number(CHAIN_ID) === 31337 && ["localhost", "127.0.0.1"].includes(window.location.hostname);

const publicProvider = new ethers.JsonRpcProvider(RPC_URL, Number(CHAIN_ID));
const readContract = new ethers.Contract(ADDRESS, ABI, publicProvider);

function App() {
    const [contract, setContract] = useState(null);
    const [account, setAccount] = useState("");
    const [isOwner, setIsOwner] = useState(false);
    const [walletStatus, setWalletStatus] = useState(
        WALLET_WRITES_ENABLED ? "Wallet not connected" : "Wallet operations temporarily disabled pending security review."
    );

    const [file, setFile] = useState(null);
    const [cid, setCid] = useState("");
    const [hash, setHash] = useState("");

    const [certificateId, setCertificateId] = useState("");
    const [revokeId, setRevokeId] = useState("");
    const [verifyFile, setVerifyFile] = useState(null);

    const [certificate, setCertificate] = useState(null);
    const [history, setHistory] = useState([]);
    const [messages, setMessages] = useState({});
    const [busy, setBusy] = useState(false);

    function notify(key, text, type = "") {
        setMessages(previous => ({
            ...previous,
            [key]: { text, type }
        }));
    }

    function errorText(error) {
        return error.reason ||
            error.shortMessage ||
            error.message;
    }

    function message(key) {
        return (
            <p className={messages[key]?.type}>
                {messages[key]?.text}
            </p>
        );
    }

    async function hashFile(selectedFile) {
        const buffer = await selectedFile.arrayBuffer();
        return ethers.keccak256(new Uint8Array(buffer));
    }

    async function connectWallet() {
        if (!WALLET_WRITES_ENABLED) return;
        try {
            if (!window.ethereum) {
                throw new Error("Please install MetaMask.");
            }

            await window.ethereum.request({
                method: "eth_requestAccounts"
            });

            await window.ethereum.request({
                method: "wallet_switchEthereumChain",
                params: [{ chainId: CHAIN_ID }]
            });

            const provider =
                new ethers.BrowserProvider(window.ethereum);

            const signer = await provider.getSigner();
            const wallet = await signer.getAddress();

            if (await provider.getCode(ADDRESS) === "0x") {
                throw new Error("Contract is not deployed.");
            }

            const instance = new ethers.Contract(
                ADDRESS, ABI, signer
            );

            const owner = await instance.owner();

            const authorized =
                wallet.toLowerCase() === owner.toLowerCase();

            setContract(instance);
            setAccount(wallet);
            setIsOwner(authorized);

            setWalletStatus(
                "Connected: " + wallet + " | " +
                (authorized ? "Authorized Issuer" : "Verifier")
            );

            await loadHistory(readContract);

        } catch (error) {
            setContract(null);
            setAccount("");
            setIsOwner(false);
            setWalletStatus(errorText(error));
        }
    }

    useEffect(() => {
        if (!WALLET_WRITES_ENABLED || !window.ethereum) return;

        const reload = () => window.location.reload();

        window.ethereum.on("accountsChanged", reload);
        window.ethereum.on("chainChanged", reload);

        return () => {
            window.ethereum.removeListener(
                "accountsChanged", reload
            );
            window.ethereum.removeListener(
                "chainChanged", reload
            );
        };
    }, []);

    async function issueCertificate() {
        try {
            if (!contract || !isOwner) {
                throw new Error(
                    "Connect an authorized issuer wallet."
                );
            }

            if (!file || !cid.trim()) {
                throw new Error(
                    "Select a certificate and enter its IPFS CID."
                );
            }

            setBusy(true);

            const documentHash = await hashFile(file);
            setHash(documentHash);

            notify(
                "issue",
                "Waiting for MetaMask confirmation...",
                "pending"
            );

            const tx = await contract.issueCertificate(
                documentHash, cid.trim()
            );

            notify("issue", "Transaction pending...", "pending");

            await tx.wait();

            const id = await contract.hashToCertificate(
                documentHash
            );

            notify(
                "issue",
                "Certificate issued successfully! ID: " +
                id + " | Transaction: " + tx.hash,
                "success"
            );

            await loadHistory(readContract);

        } catch (error) {
            notify("issue", errorText(error), "error");
        } finally {
            setBusy(false);
        }
    }

    async function verifyCertificate() {
        try {
            setCertificate(null);

            if (!/^[1-9]\d*$/.test(certificateId)) {
                throw new Error("Enter a valid certificate ID.");
            }

            const result = await readContract.verifyCertificate(
                certificateId
            );

            setCertificate(result);
            notify("verify", "");

        } catch (error) {
            notify("verify", errorText(error), "error");
        }
    }

    async function verifyDocument() {
        try {
            if (!verifyFile) {
                throw new Error("Select a certificate document.");
            }

            const documentHash = await hashFile(verifyFile);

            const valid = await readContract.verifyByHash(
                documentHash
            );

            notify(
                "hash",
                valid
                    ? "VALID: Document matches an active blockchain certificate."
                    : "INVALID: Document is unregistered or revoked.",
                valid ? "success" : "error"
            );

        } catch (error) {
            notify("hash", errorText(error), "error");
        }
    }

    async function revokeCertificate() {
        try {
            if (!contract || !isOwner) {
                throw new Error("Unauthorized access.");
            }

            if (!/^[1-9]\d*$/.test(revokeId)) {
                throw new Error("Enter a valid certificate ID.");
            }

            setBusy(true);

            notify(
                "revoke",
                "Waiting for MetaMask confirmation...",
                "pending"
            );

            const tx = await contract.revokeCertificate(revokeId);

            notify("revoke", "Transaction pending...", "pending");

            await tx.wait();

            setCertificate(null);

            notify(
                "hash",
                "Verify the document again for its latest status."
            );

            notify(
                "revoke",
                "Certificate revoked successfully!",
                "success"
            );

            await loadHistory(readContract);

        } catch (error) {
            notify("revoke", errorText(error), "error");
        } finally {
            setBusy(false);
        }
    }

   const historyRequest = React.useRef(false);

async function loadHistory(instance) {
    if (historyRequest.current) return;

    historyRequest.current = true;

    try {
        const configuredBlock =
            import.meta.env.VITE_DEPLOYMENT_BLOCK;

        if (Number(CHAIN_ID) === 11155111 && !configuredBlock) {
            throw new Error("Deployment block is not configured.");
        }

        const fromBlock = Number(configuredBlock || 0);

        if (!Number.isSafeInteger(fromBlock) || fromBlock < 0) {
            throw new Error("Invalid deployment block.");
        }

        notify("history", "Loading blockchain activity...", "pending");

        const logs = await publicProvider.getLogs({
            address: ADDRESS,
            fromBlock: fromBlock,
            toBlock: "latest"
        });

        const events = [];

        for (const log of logs) {
            const parsed = instance.interface.parseLog(log);

            if (!parsed) continue;

            events.push({
                event: {
                    args: parsed.args,
                    blockNumber: log.blockNumber,
                    transactionHash: log.transactionHash,
                    index: log.index
                },
                type: parsed.name === "CertificateIssued"
                    ? "Certificate Issued"
                    : "Certificate Revoked"
            });
        }

        events.sort((a, b) =>
            b.event.blockNumber - a.event.blockNumber ||
            b.event.index - a.event.index
        );

        setHistory(events);
        notify("history", "");

    } catch (error) {
        console.error("Blockchain history error:", error);

        notify(
            "history",
            "Unable to refresh blockchain history. Please try again.",
            "error"
        );

    } finally {
        historyRequest.current = false;
    }
}

useEffect(() => {
    loadHistory(readContract);
}, []);

    return (
        <>
            <header>
                <h1>Internship Certificate System</h1>
                <p>Blockchain-Based Certificate Verification</p>

                <button
                    id="connectWallet"
                    onClick={connectWallet} disabled={!WALLET_WRITES_ENABLED}
                >
                    {!WALLET_WRITES_ENABLED ? "Public Verification Mode" : account ? "Wallet Connected" : "Connect MetaMask"}
                </button>

                <p
                    id="walletStatus"
                    style={{ color: account ? "#86efac" : "#cbd5e1" }}
                >
                    {walletStatus}
                </p>
            </header>

            <main>
                <section>
                    <h2>Issue Certificate</h2>
                    <p>
                        Register a certificate document on the blockchain.
                    </p>

                    <label>Upload Certificate</label>

                    <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={async event => {
    const selectedFile = event.target.files[0] || null;
    setFile(selectedFile);
    setHash("");
    setCid("");

    if (selectedFile) {
        try {
            const documentHash = await hashFile(selectedFile);
            setHash(documentHash);
            notify("issue", "Document hash generated successfully!", "success");
        } catch (error) {
            notify("issue", errorText(error), "error");
        }
    }
}}
                    />

                    <input
                        value={hash}
                        placeholder="Generated Document Hash"
                        readOnly
                    />

                    <input
                        value={cid}
                        placeholder="IPFS Content Identifier (CID)"
                        onChange={event => setCid(event.target.value)}
                    />

                    <p>
                        Upload fictional demonstration documents
                        to public IPFS before entering the CID.
                    </p>

                    <button
                        id="issueBtn"
                        onClick={issueCertificate}
                        disabled={busy || !isOwner}
                    >
                        Issue Certificate
                    </button>

                    {message("issue")}
                </section>

                <section>
                    <h2>Verify Certificate by ID</h2>

                    <input
                        type="number"
                        min="1"
                        placeholder="Enter Certificate ID"
                        value={certificateId}
                        onChange={event =>
                            setCertificateId(event.target.value)
                        }
                    />

                    <button
                        id="verifyBtn"
                        onClick={verifyCertificate}
                    >
                        Verify Certificate
                    </button>

                    {message("verify")}

                    {certificate && (
                        <div
                            id="verifyResult"
                            className={
                                certificate.isValid
                                    ? "success"
                                    : "error"
                            }
                        >
                            <p>Certificate ID: {String(certificate.id)}</p>
                            <p>Document Hash: {certificate.documentHash}</p>
                            <p>IPFS CID: {certificate.ipfsCID}</p>
                            <p>Issuer: {certificate.issuer}</p>

                            <p>
                                Issued At: {
                                    new Date(
                                        Number(certificate.issuedAt) * 1000
                                    ).toLocaleString()
                                }
                            </p>

                            <p>
                                Status: {
                                    certificate.isValid
                                        ? "VALID"
                                        : "REVOKED"
                                }
                            </p>

                             {/^(b[a-z2-7]+|Qm[1-9A-HJ-NP-Za-km-z]{44})$/.test(certificate.ipfsCID) && (
                                <a
                                    href={
                                        "https://ipfs.io/ipfs/" +
                                        certificate.ipfsCID
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    View Original IPFS Certificate
                                </a>
                            )}
                        </div>
                    )}
                </section>

                <section>
                    <h2>Verify Certificate by Document</h2>

                    <p>
                        Check whether a document matches a registered
                        blockchain certificate.
                    </p>

                    <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg"
                        onChange={event =>
                            setVerifyFile(event.target.files[0] || null)
                        }
                    />

                    <button
                        id="verifyHashBtn"
                        onClick={verifyDocument}
                    >
                        Verify Document
                    </button>

                    {message("hash")}
                </section>

                <section>
                    <h2>Revoke Certificate</h2>

                    <p>Only the authorized issuer can revoke certificates.</p>

                    <input
                        type="number"
                        min="1"
                        placeholder="Enter Certificate ID"
                        value={revokeId}
                        onChange={event => setRevokeId(event.target.value)}
                    />

                    <button
                        id="revokeBtn"
                        onClick={revokeCertificate}
                        disabled={busy || !isOwner}
                    >
                        Revoke Certificate
                    </button>

                    {message("revoke")}
                </section>

                <section>
                    <h2>Blockchain Activity History</h2>

                    <button
                        id="refreshHistory"
                        onClick={() => loadHistory(readContract)}
                    >
                        Refresh History
                    </button>

                    {message("history")}

                    <div id="eventHistory">
                        {history.length === 0 && "No activity loaded."}

                        {history.map(({ event, type }) => (
                            <div
                                className="event-item"
                                key={
                                    event.transactionHash + "-" + event.index
                                }
                            >
                                <strong>{type}</strong>

                                <p>
                                    Certificate ID: {String(event.args[0])}
                                </p>

                                <p>Block: {event.blockNumber}</p>

                                <p>
                                    Transaction: {event.transactionHash}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <footer>
                <p>Blockchain Internship Certificate System</p>
                <p>Powered by React, Ethereum, Solidity, MetaMask and IPFS</p>
            </footer>
        </>
    );
}

createRoot(document.getElementById("root")).render(<App />);
