# Blockchain Tabanlı Sertifika Doğrulama Sistemi

Bu proje, Docker üzerinde çalışan yerel bir blokzincir ağı (Ganache) kullanarak, KVKK uyumlu (hash tabanlı) sertifika oluşturma, doğrulama ve iptal etme işlemlerini gerçekleştiren bir sistemdir.

## 📂 Proje Yapısı
* **dapp/**: Hardhat projesi (Akıllı kontratlar, testler ve deploy scriptleri).
* **client/**: Node.js tabanlı CLI (Komut satırı arayüzü).
* **docker-compose.yml**: Ganache, Hardhat ve Client servislerini ayağa kaldıran altyapı dosyası.

## 🚀 Kurulum ve Çalıştırma

1. **Konteynerleri Başlatın:**
   ```bash
   docker-compose up -d

![Docker Altyapısı](docker.jpg)

2. **Akıllı Kontratı Derleyin ve Test Edin::**
    ```bash

![Test Sonuçları](test.jpg)

docker-compose exec hardhat npx hardhat test
3. **Kontratı Ağa Dağıtın (Deploy):**

![Deploy Çıktısı](hardhat.jpg)
    

docker-compose exec hardhat npx hardhat run scripts/deploy.js --network localhost
(Çıktıdaki kontrat adresini client/index.js dosyasına kaydedin)

4. **İstemci Kütüphanelerini Yükleyin::**


    ```bash

docker-compose exec client npm install

![Client Kurulum](istemci.jpg)

Kullanım Senaryoları
1. Sertifika Oluşturma (Issue)
Yetkili kurum sertifikayı oluşturur. Kişisel veriler (Ad, Soyad, Öğrenci No) ve Salt birleştirilip hashlenir.

Bash

docker-compose exec client node index.js issue <ID> <OgrNo> <AdSoyad> <Salt>
# Örnek:
docker-compose exec client node index.js issue CERT001 123456 "Ahmet Yilmaz" gizli123

![Sertifika Oluşturma](olusturma.jpg)

2. Sertifika Doğrulama (Verify)
Kullanıcı, elindeki bilgilerin blokzincirdeki hash ile eşleşip eşleşmediğini ve sertifikanın iptal edilip edilmediğini sorgular.

Bash

docker-compose exec client node index.js verify CERT001 123456 "Ahmet Yilmaz" gizli123

![Doğrulama](dogrulama.jpg)

3. Sertifika İptali (Revoke)
Hatalı bir sertifika iptal edilir.

Bash

docker-compose exec client node index.js revoke CERT001

![İptal İşlemi](iptal.jpg)

🔒 Güvenlik ve Gizlilik (KVKK)
Hashleme: Kişisel veriler keccak256(OgrNo|AdSoyad|Salt) formatında özetlenir.

Salt: Sözlük saldırılarına karşı her kayıt için rastgele bir 'tuz' değeri kullanılır.

Zincir Verisi: Blokzincire asla açık metin (plaintext) kişisel veri yazılmaz. Sadece Hash ve Meta Veriler (Kurum adı, Tarih) saklanır.