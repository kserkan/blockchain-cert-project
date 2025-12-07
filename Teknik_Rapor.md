# Proje Raporu: Docker ve Web Arayüzü ile Blockchain Sertifika Sistemi

**Ders:** Dijital Dönüşüme Giriş (1229748)
**Bölüm:** Yazılım Mühendisliği | Konya Teknik Üniversitesi
**Konu:** Blockchain Tabanlı KVKK Uyumlu Sertifika Yönetimi

---

## 1. Giriş ve Amaç
Bu proje, dijital sertifikaların (diploma, katılım belgesi vb.) blokzincir teknolojisi üzerinde güvenli ve şeffaf bir şekilde saklanmasını sağlayan, kullanıcı dostu bir web arayüzüne sahip altyapı çalışmasıdır.

Geleneksel sistemlerin aksine, bu projede:
* **Merkeziyetsiz Doğrulama:** Kurumdan bağımsız teyit imkanı.
* **KVKK Uyumu:** Kişisel veriler zincire açıkça yazılmaz; **Hash + Salt** yöntemiyle maskelenir.
* **Kolay Erişim:** Son kullanıcılar karmaşık kodlar yerine Web Arayüzü üzerinden işlem yapar.

## 2. Sistem Mimarisi
Proje, mikroservis mimarisine uygun olarak **Docker Compose** üzerinde çalışan 3 ana konteynerden oluşur:

### 2.1. Bileşenler
1.  **Ganache (Chain):** Yerel Ethereum blokzincir ağı (Port: 8545).
2.  **Hardhat:** Akıllı kontrat geliştirme ve test ortamı.
3.  **Client (Web Server):** Node.js ve Express.js üzerinde çalışan, 3000 portundan yayın yapan web sunucusu. Kullanıcı taleplerini (HTTP) alıp blokzincir işlemlerine (RPC) dönüştürür.

---

## 3. Kurulum ve Başlatma

### 3.1. Altyapı
`docker-compose up -d --build` komutu ile sistem ayağa kaldırılmıştır.
* **Ganache:** Blok üretmeye başlar.
* **Client:** `http://localhost:3000` adresinde sunucuyu başlatır.

![Docker Altyapısı](docker.jpg)

### 3.2. Akıllı Kontrat Dağıtımı
`CertificateRegistry` kontratı ağa yüklenmiş ve adresi web sunucusu (Client) ile entegre edilmiştir.

![Deploy Çıktısı](hardhat.jpg)

---

## 4. Test Süreci

Sistemin güvenilirliği iki aşamada doğrulanmıştır:

### 4.1. Birim Testleri (Backend)
Hardhat test kütüphanesi ile akıllı kontratın `issue`, `verify` ve `revoke` fonksiyonları kod seviyesinde test edilmiştir.
* **Sonuç:** 3 test başarıyla geçti.


### 4.2. Arayüz Testleri (Frontend)
Web arayüzü üzerinden yapılan uçtan uca testler:
1.  **Oluşturma:** Form üzerinden gönderilen veriler başarıyla blokzincire işlendi.
2.  **Doğrulama:** Girilen doğru veriler ile sistemden "Geçerli" onayı alındı.
3.  **Hata Kontrolü:** Yanlış isim veya salt girildiğinde sistem "Geçersiz" uyarısı vererek Hash güvenliğini kanıtladı.


![Doğrulama Ekranı](dogrulama.jpg)

---

## 5. Güvenlik ve Gizlilik (KVKK) Değerlendirmesi

Bu projede kişisel verilerin korunması için **"Off-Chain Privacy"** (Zincir Dışı Gizlilik) yöntemi uygulanmıştır.

1.  **Veri Maskeleme:** Öğrenci bilgileri (Ad, Soyad) ham haliyle saklanmaz.
2.  **Tuzlama (Salting):** Her kayıt için rastgele bir `salt` değeri eklenerek Sözlük Saldırıları (Dictionary Attacks) engellenir.
3.  **Özetleme:** `keccak256(Veri + Salt)` formülü ile geri döndürülemez bir özet üretilir ve zincire sadece bu özet yazılır.

## 6. Sonuç
Docker üzerinde çalışan, web tabanlı ve KVKK uyumlu bir blokzincir sertifika sistemi başarıyla geliştirilmiştir. Kullanıcılar herhangi bir blokzincir bilgisine ihtiyaç duymadan, tarayıcı üzerinden sertifika işlemlerini güvenle gerçekleştirebilmektedir.

