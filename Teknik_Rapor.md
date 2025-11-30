# Ctnrl + Shift + V

**Ders:** Dijital Dönüşüme Giriş (1229748)
**Bölüm:** Yazılım Mühendisliği | Konya Teknik Üniversitesi
**Konu:** Blockchain Tabanlı KVKK Uyumlu Sertifika Yönetimi

---

## 1. Giriş ve Amaç
Bu proje, dijital sertifikaların (diploma, katılım belgesi, rozet vb.) blokzincir teknolojisi üzerinde güvenli, değiştirilemez ve şeffaf bir şekilde saklanmasını sağlayan bir altyapı çalışmasıdır.

Geleneksel veritabanlarının aksine, bu sistemde merkezi otoriteye ihtiyaç duymadan doğrulama yapılabilir. Ayrıca, **Kişisel Verilerin Korunması Kanunu (KVKK)** gereği, öğrencilerin kişisel verileri (Ad, Soyad, Okul No) doğrudan zincire yazılmaz; bunun yerine kriptografik **Hash + Salt** yöntemiyle maskelenerek saklanır.

## 2. Sistem Mimarisi ve Teknik Yığın
Proje, mikroservis mimarisine uygun olarak **Docker Compose** üzerinde çalışan 3 ana konteynerden oluşur. Tüm servisler `certnet` adlı kapalı bir ağ üzerinde haberleşir.

### 2.1. Bileşenler
1.  **Ganache (Chain):** Yerel Ethereum blokzincir ağıdır. Akıllı kontratlar buraya dağıtılır (Port: 8545).
2.  **Hardhat:** Akıllı kontratların derlenmesi, test edilmesi ve ağa dağıtılmasından sorumlu geliştirme ortamıdır.
3.  **Client (İstemci):** Node.js tabanlı Komut Satırı Arayüzü (CLI). Kullanıcıların sertifika oluşturmasını ve doğrulamasını sağlar.

---

## 3. Kurulum ve Başlatma Kanıtları

Projenin çalıştırılması için Docker altyapısı kullanılmıştır.

### 3.1. Konteynerlerin Başlatılması
`docker-compose up -d` komutu ile Ganache, Hardhat ve Client servisleri ayağa kaldırılmıştır. Aşağıdaki ekran görüntüsünde konteynerlerin "Started" durumunda olduğu görülmektedir:

![Docker Altyapısı](docker.jpg)

### 3.2. Akıllı Kontratın Dağıtılması (Deploy)
Hardhat servisi üzerinden `CertificateRegistry.sol` kontratı yerel ağa (localhost) dağıtılmıştır. Dağıtım sonucunda kontrat adresi (Address) alınmıştır:

![Deploy Çıktısı](hardhat.jpg)

### 3.3. İstemci Kurulumu
İstemci uygulamasının çalışması için gerekli Node.js paketleri `npm install` komutu ile yüklenmiştir:

![Client Kurulum](istemci.jpg)

---

## 4. Test Süreci

Sistemin güvenilirliği, Hardhat test kütüphanesi kullanılarak yazılan birim testleri (Unit Tests) ile doğrulanmıştır.
* **Issue:** Sertifika verme fonksiyonu test edildi.
* **Verify:** Doğrulama fonksiyonu test edildi.
* **Revoke:** İptal mekanizması test edildi.

Test sonucu: **3 passing** (3 test başarıyla geçti).

![Test Sonuçları](test.jpg)

---

## 5. Uygulama Senaryoları (Demo)

Sistem üzerinde gerçek zamanlı sertifika işlemleri gerçekleştirilmiştir.

### 5.1. Sertifika Oluşturma (Issue)
Yetkili kullanıcı, öğrenci bilgilerini ve gizli bir "Salt" değerini kullanarak sertifikayı oluşturur.
* **Komut:** `node index.js issue CERT001 123456 "Ahmet Yilmaz" gizli123`
* **Sonuç:** Zincire hash değeri yazıldı ve işlem onaylandı.

![Sertifika Oluşturma](olusturma.jpg)

### 5.2. Sertifika Doğrulama (Verify)
Herhangi bir kullanıcı, elindeki sertifika bilgilerini girerek doğruluğunu teyit edebilir.
* **Komut:** `node index.js verify CERT001 123456 "Ahmet Yilmaz" gizli123`
* **Sonuç:** `✅ SERTİFİKA GEÇERLİ` yanıtı alındı.

![Doğrulama](dogrulama.jpg)

### 5.3. Sertifika İptali (Revoke)
Hatalı oluşturulan veya geçerliliğini yitiren bir sertifika, yetkili tarafından iptal edilir.
* **Komut:** `node index.js revoke CERT001`
* **Sonuç:** İptal işlemi blokzincire işlendi.

![İptal İşlemi](iptal.jpg)

### 5.4. İptal Sonrası Kontrol
İptal edilen sertifika tekrar doğrulanmak istendiğinde sistemin reddetmesi gerekir.
* **Komut:** `node index.js verify CERT001 ...`
* **Sonuç:** Sistem `BAD_DATA` veya `SERTİFİKA GEÇERSİZ` hatası döndürerek sertifikanın artık geçerli olmadığını kanıtladı.

![İptal Sonrası Doğrulama](iptaldogrulama.jpg)

---

## 6. Sonuç ve Değerlendirme
Bu projede, Docker üzerinde çalışan güvenli ve ölçeklenebilir bir blokzincir sertifika sistemi başarıyla geliştirilmiştir.
* **Güvenlik:** Kişisel veriler Keccak256 algoritması ile şifrelenerek KVKK uyumu sağlanmıştır.
* **Şeffaflık:** Tüm işlemler (oluşturma ve iptal) blokzincir üzerinde izlenebilir durumdadır.
* **Kullanılabilirlik:** Geliştirilen CLI arayüzü ile işlemler hızlı ve hatasız bir şekilde gerçekleştirilmiştir.