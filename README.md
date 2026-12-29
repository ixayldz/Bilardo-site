# Bilardo web sitesi

Bu klasör ayrı bir GitHub deposunun kök dizini olarak hazırlandı. GitHub Pages yalnızca `public/` içeriğini yayımlar.

1. Klasörün içeriğini, gizli `.github` dizini dahil, sitenin GitHub deposuna koy. Varsayılan dal `main`.
2. Depoda **Settings → Pages → Source** altında **GitHub Actions** seç. Ardından **Actions → Bilardo Pages → Run workflow** ile ilk yayını çalıştır.
3. Windows paketini herkese açık depoda **Releases** bölümüne tam olarak `Bilardo-Windows.zip` adıyla ekle. Sürümü taslak veya ön sürüm bırakma. Bilardo Release iş akışı paketi doğrular. Ardından Bilardo Pages, main dalından en son sürümün ZIP bağlantısını ve boyutunu yayımlar. Paket sonradan eklenirse Bilardo Pages iş akışını main dalında elle başlat. Eksikse indirme düğmesi durumu açıklar.
4. Oyun sunucusu seçilince `public/bilardo.json` içinde `server` alanına HTTPS kök adresini yaz. Aynı ayarla masaüstü paketini tekrar oluştur ve yeni sürüme yükle. Boş adres çevrimdışı sürüm anlamına gelir.

## Sıralama

[Sıralama sayfası](https://ixayldz.github.io/Bilardo-site/siralama/) ilk 100 oyuncuyu genel Elo ve içinde bulunulan ayın galibiyet sayısına göre listeler. Sayfa açıkken dakikada bir yenilenir. Arama ilk 100 ile sınırlıdır. Ay başlangıcı Türkiye saatine göre belirlenir.

Sayfada yalnızca Supabase'in tarayıcılar için yayınlanabilir anahtarı kullanılır. Sıralama sorgusu oyuncu adı, avatar rengi ve istatistikleri döndürür. Veritabanı tablosuna doğrudan erişim gerekmez. Sitede hiçbir sunucu anahtarı kullanılmamalıdır.

## Hesaplar

Pages e-posta veya şifre toplamaz. Hesap oluştur düğmesi kullanıcıyı oyun sunucusunun `/kayit` sayfasına götürür. Oyun ve kayıt formu aynı hesabı kullanır. Yayımlama sırasında sunucuya `BILARDO_SITE_URL` olarak sitenin tam HTTPS adresi verildiğinde kayıt ekranındaki geri dönüş bağlantısı da etkinleşir.

## Doğrulama

Yerel web ve oyun testi için ana Bilardo projesinde `Bilardo-Baslat.cmd` bulunur. GitHub deposuna yalnız bu site klasörünün içeriği girmeli. Hesap deposu, Unity projesi ve oyun günlükleri siteye dahil edilmez.

[GitHub Pages iş akışları](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [Sürüm indirme bağlantısı](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases) · [GitHub Pages sınırları](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
