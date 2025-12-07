Blockchain Tabanlı Sertifika Doğrulama Sistemi (Web UI)

GitHub Repo:https://github.com/kserkan/blockchain-cert-project

Ders: Dijital Dönüşüme Giriş (1229748)

Bölüm: Yazılım Mühendisliği | Konya Teknik Üniversitesi

Konu: Blockchain Tabanlı KVKK Uyumlu Sertifika Yönetimi

📖 Proje Hakkında

Bu proje, dijital sertifikaların (diploma, katılım belgesi vb.) blokzincir üzerinde güvenli, değiştirilemez ve şeffaf bir şekilde saklanmasını sağlayan bir sistemdir. Kullanıcılar Web Arayüzü üzerinden kolayca işlem yapabilir.

Öne Çıkan Özellikler:

Tamamen Dockerize: Tek komutla tüm altyapı (Zincir, API, Web Sunucusu) ayağa kalkar.

KVKK Uyumu: Kişisel veriler (Ad, Soyad) zincire yazılmaz. Bunun yerine Hash + Salt yöntemiyle maskelenmiş veriler saklanır.

Akıllı Kontrat: Sertifika yaşam döngüsü (Oluşturma, Doğrulama, İptal) Solidity kontratı ile yönetilir.

📂 Proje Yapısı

dapp/: Hardhat projesi (Akıllı kontratlar, testler ve deploy scriptleri).

client/: Node.js & Express.js tabanlı Web Sunucusu ve Frontend arayüzü.

docker-compose.yml: Tüm altyapıyı (Ganache, Hardhat, Web Server) tek komutla ayağa kaldıran dosya.

🚀 Kurulum ve Başlatma (Installation)

Projenin çalıştırılması için bilgisayarınızda Docker Desktop yüklü olmalıdır.

Adım 1: Servisleri Başlatın

Terminali proje dizininde açın ve sistemi inşa edip başlatın:

docker-compose up -d --build

 Konteynerlerin (Ganache, Hardhat, Client) başarıyla "Started" durumuna geçtiği görülmektedir:

 ![Docker Altyapısı](docker.jpg)

Adım 2: Akıllı Kontratı Dağıtın (Deploy)

Zincir sıfırlandığında kontratı tekrar yüklemeniz gerekir. Hardhat servisi üzerinden CertificateRegistry kontratını yerel ağa yükleyin:

docker-compose exec hardhat npx hardhat run scripts/deploy.js --network localhost

 Kontrat başarıyla dağıtılmış ve kontrat adresi (Address) üretilmiştir:

![Adresler](hardhat.jpg)

⚠️ ÖNEMLİ: Çıktıdaki Contract Address değerini ve Ganache loglarındaki Private Key değerini client/index.js dosyasına kaydetmeyi ve ardından docker-compose restart client komutunu çalıştırmayı unutmayın!


![Baslatma](restart.jpg)

Adım 3: Birim Testleri (Opsiyonel)

Sistemin çekirdek fonksiyonlarını (Issue, Verify, Revoke) test etmek için:

docker-compose exec hardhat npx hardhat test


Sonuç: 3 test senaryosu da başarıyla geçmiştir (3 passing).

💻 Web Arayüzü Kullanımı (Demo)

Proje çalışır durumdayken tarayıcınızı açın ve şu adrese gidin:

👉 http://localhost:3000

1. Sertifika Oluşturma (Issue)

Web Arayüzü: "Oluştur" sekmesine gelin.

İşlem: Öğrenci No, Ad Soyad ve Gizli Anahtar (Salt) bilgilerini girin.

Sonuç: "Sertifika Başarıyla Blokzincire Yazıldı" mesajı ve Hash değeri görüntülenir.

![Olusturma](olusturma.jpg)

2. Sertifika Doğrulama (Verify)

Web Arayüzü: "Doğrula" sekmesine gelin.

İşlem: Bilgileri girip "Sorgula" butonuna basın.

Sonuç: Bilgiler blokzincirle eşleşiyorsa yeşil kutucukta "✅ SERTİFİKA GEÇERLİ" mesajı, kurum ve tarih bilgileri görünür.

![Dogtulama](dogrulama.jpg)

3. Sertifika İptali (Revoke)

Web Arayüzü: "İptal Et" sekmesine gelin.

İşlem: Sertifika ID'sini girip iptal butonuna basın.

Sonuç: Sertifika blokzincirde "Revoked" (İptal) olarak işaretlenir. Tekrar doğrulama yapıldığında "GEÇERSİZ" uyarısı verir.

![İptal](iptal.jpg)

🛠️ Teknik Yığın

Altyapı: Docker & Docker Compose

Blockchain: Ganache (Local EVM)

Backend: Node.js, Express.js

Frontend: HTML5, CSS3, JavaScript (Fetch API)

Smart Contract: Solidity ^0.8.20

Test: Hardhat & Chai