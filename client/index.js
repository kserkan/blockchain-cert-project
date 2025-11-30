const { ethers } = require("ethers");
const fs = require("fs");

// 1. AYARLAR
const CONTRACT_ADDRESS = "0x915fC6048a25d45f9ACa04e34cCF6D4aFbE85E5D"; 
const RPC_URL = process.env.RPC_URL || "http://ganache:8545";


const PRIVATE_KEY = "0x8855195658d9eff007409be56d5dc0523b4ae56da6132cae3ebb5dff39eabe39"; 

// ABI dosyasını oku
const abiFile = JSON.parse(fs.readFileSync("./CertificateRegistry.json", "utf8"));
const CONTRACT_ABI = abiFile.abi;

async function main() {
    // Komut satırı argümanlarını al
    const args = process.argv.slice(2);
    const command = args[0];

    if (!command) {
        console.log("Kullanım: node index.js <komut> [parametreler]");
        console.log("Komutlar: issue, verify, revoke");
        return;
    }

    // Blockchain bağlantısı
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    // --- KOMUT: ISSUE (Sertifika Ver) ---
    if (command === "issue") {
        // Kullanım: node index.js issue <id> <ogrNo> <adSoyad> <salt>
        const [idRaw, ogrNo, adSoyad, salt] = args.slice(1);
        
        if (!idRaw || !ogrNo || !adSoyad || !salt) {
            console.error("Eksik parametre! Kullanım: issue <id> <ogrNo> <adSoyad> <salt>");
            return;
        }

        console.log(`Sertifika hazırlanıyor: ${adSoyad} (${ogrNo})...`);

        // 1. Verileri formatla ve Hash'le (Gizlilik için önemli!)
        // Format: OgrNo|AdSoyad|Salt
        const dataString = `${ogrNo}|${adSoyad.toUpperCase().trim()}|${salt}`;
        const holderHash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
        
        // ID'yi bytes32 formatına çevir (Uzunluğu 31 karakterden az olmalı)
        const idBytes32 = ethers.encodeBytes32String(idRaw);

        try {
            const tx = await contract.issue(
                idBytes32,
                holderHash,
                "Dijital Donusum Sertifikasi", // Sertifika Başlığı
                "Konya Teknik Univ",           // Kurum
                0                              // Süresiz
            );
            console.log("İşlem gönderildi, onay bekleniyor...");
            await tx.wait();
            console.log(`✅ BAŞARILI! Sertifika oluşturuldu. ID: ${idRaw}`);
            console.log(`Holder Hash (Saklanan): ${holderHash}`);
        } catch (error) {
            console.error("HATA:", error.reason || error.message);
        }
    }

    // --- KOMUT: VERIFY (Sertifika Doğrula) ---
    else if (command === "verify") {
        // Kullanım: node index.js verify <id> <ogrNo> <adSoyad> <salt>
        const [idRaw, ogrNo, adSoyad, salt] = args.slice(1);

        // Hash'i tekrar üretiyoruz (Doğrulama için)
        const dataString = `${ogrNo}|${adSoyad.toUpperCase().trim()}|${salt}`;
        const holderHash = ethers.keccak256(ethers.toUtf8Bytes(dataString));
        const idBytes32 = ethers.encodeBytes32String(idRaw);

        console.log(`Sertifika aranıyor: ${idRaw}...`);

        const result = await contract.verify(idBytes32, holderHash);
        // Dönenler: [valid, isRevoked, issuedAt, expiresAt, title, issuer]

        if (result[0] === true) {
            console.log("\n✅ SERTİFİKA GEÇERLİ!");
            console.log(`Başlık: ${result[4]}`);
            console.log(`Kurum:  ${result[5]}`);
            console.log(`Veriliş Tarihi: ${new Date(Number(result[2]) * 1000).toLocaleString()}`);
        } else {
            console.log("\n❌ SERTİFİKA GEÇERSİZ!");
            if (result[1] === true) console.log("Sebep: Sertifika İPTAL EDİLMİŞ.");
            else console.log("Sebep: Kayıt bulunamadı veya bilgiler eşleşmiyor.");
        }
    }

    // --- KOMUT: REVOKE (Sertifika İptal Et) ---
    else if (command === "revoke") {
        const idRaw = args[1];
        const idBytes32 = ethers.encodeBytes32String(idRaw);

        try {
            const tx = await contract.revoke(idBytes32);
            console.log("İptal işlemi gönderildi...");
            await tx.wait();
            console.log(`⚠️ Sertifika iptal edildi: ${idRaw}`);
        } catch (error) {
            console.error("HATA:", error.reason || error.message);
        }
    }
}

main();