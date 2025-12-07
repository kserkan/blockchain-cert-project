const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");
const { ethers } = require("ethers");
const fs = require("fs");

const app = express();
app.use(bodyParser.json());
// Statik dosyaları (HTML, CSS) 'public' klasöründen sun
app.use(express.static(path.join(__dirname, "public")));

// --- AYARLAR (LÜTFEN GÜNCEL DEĞERLERİNİZİ BURAYA GİRİN) ---
const CONTRACT_ADDRESS = "0x19649B033a2d56bD12c84b0B0e3151918D1d564d"; // <-- Deploy çıktısındaki yeni adresi buraya yapıştırın
const PRIVATE_KEY = "0x533b1e5f819d3a7ec480770714fc1b569d073fe3b0d2a341d94b0f5c7fe60ae6";      // <-- Ganache loglarındaki (0) nolu private key'i buraya yapıştırın
const RPC_URL = process.env.RPC_URL || "http://ganache:8545";

// ABI Yükleme
let CONTRACT_ABI;
try {
    const abiFile = JSON.parse(fs.readFileSync("./CertificateRegistry.json", "utf8"));
    CONTRACT_ABI = abiFile.abi;
} catch (e) {
    console.error("HATA: CertificateRegistry.json bulunamadı! Lütfen 'dapp' klasöründen kopyalayın.");
}

// Blockchain Bağlantısını Hazırlayan Fonksiyon
async function getContract() {
    if (!CONTRACT_ADDRESS || !PRIVATE_KEY || CONTRACT_ADDRESS === "0x..." || PRIVATE_KEY === "0x...") {
        throw new Error("Lütfen index.js dosyasındaki CONTRACT_ADDRESS ve PRIVATE_KEY alanlarını doldurun!");
    }
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
}

// --- API UÇ NOKTALARI (Endpoints) ---

// 1. Sertifika Oluştur (Issue)
app.post("/api/issue", async (req, res) => {
    try {
        const { id, ogrNo, adSoyad, salt } = req.body;
        console.log(`[ISSUE] İstek Geldi: ${adSoyad} (${id})`);
        
        const contract = await getContract();

        // Hash Üretimi (KVKK için veriler gizleniyor)
        const dataString = `${ogrNo}|${adSoyad.toUpperCase().trim()}|${salt}`;
        const holderHash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
        const idBytes32 = ethers.encodeBytes32String(id);

        // İşlemi Gönder
        const tx = await contract.issue(
            idBytes32,
            holderHash,
            "Dijital Donusum Sertifikasi",
            "Konya Teknik Univ",
            0
        );
        console.log("İşlem gönderildi, onay bekleniyor...");
        await tx.wait();
        
        console.log("Başarılı!");
        res.json({ success: true, message: "Sertifika Başarıyla Blokzincire Yazıldı!", hash: holderHash });
    } catch (error) {
        console.error("HATA:", error);
        res.status(500).json({ success: false, error: error.reason || error.message });
    }
});

// 2. Sertifika Doğrula (Verify)
app.post("/api/verify", async (req, res) => {
    try {
        const { id, ogrNo, adSoyad, salt } = req.body;
        console.log(`[VERIFY] Sorgulanıyor: ${id}`);

        const contract = await getContract();

        // Doğrulama için Hash'i tekrar üret
        const dataString = `${ogrNo}|${adSoyad.toUpperCase().trim()}|${salt}`;
        const holderHash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
        const idBytes32 = ethers.encodeBytes32String(id);

        const result = await contract.verify(idBytes32, holderHash);
        // result dizisi: [valid, isRevoked, issuedAt, expiresAt, title, issuer]

        if (result[0] === true) {
            res.json({ 
                valid: true, 
                message: "✅ SERTİFİKA GEÇERLİ",
                details: {
                    title: result[4],
                    issuer: result[5],
                    date: new Date(Number(result[2]) * 1000).toLocaleString()
                }
            });
        } else {
            let reason = "Kayıt bulunamadı veya bilgiler eşleşmiyor.";
            if (result[1] === true) reason = "Sertifika İPTAL EDİLMİŞ (Revoked).";
            
            res.json({ valid: false, message: "❌ SERTİFİKA GEÇERSİZ", reason: reason });
        }
    } catch (error) {
        console.error("HATA:", error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3. Sertifika İptal (Revoke)
app.post("/api/revoke", async (req, res) => {
    try {
        const { id } = req.body;
        console.log(`[REVOKE] İptal İsteği: ${id}`);
        
        const contract = await getContract();
        const idBytes32 = ethers.encodeBytes32String(id);

        const tx = await contract.revoke(idBytes32);
        await tx.wait();

        res.json({ success: true, message: "Sertifika İptal Edildi." });
    } catch (error) {
        console.error("HATA:", error);
        res.status(500).json({ success: false, error: error.reason || error.message });
    }
});

// Sunucuyu Başlat
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Web Sunucusu Çalışıyor: http://localhost:${PORT}`);
});