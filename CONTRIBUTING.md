# Katkıda bulunma rehberi

Katkın için teşekkürler! Proje bilerek bağımlılıksız tutuluyor: saf HTML, CSS ve JavaScript.

## Başlamak

1. Depoyu fork'la ve klonla.
2. `index.html` dosyasını tarayıcıda aç (derleme adımı yok).
3. Değişikliklerini `css/style.css` ve `js/app.js` içinde yap, sayfayı yenileyip dene.

## Kurallar

- **Bağımlılık ekleme.** Harici kütüphane, CDN veya build aracı eklemeden çözmeye çalış.
- **Kullanıcı verisini escape et.** Kullanıcıdan gelen metni HTML'e basarken `esc()` kullan.
- **Renkleri sabit yazma.** Stillerde `var(--accent)`, `var(--card)` gibi tema değişkenlerini kullan ki tema özelleştirmesi bozulmasın.
- **Veri biçimini koru.** `localStorage` yapısını değiştirirsen eski yedeklerin açılmasını bozma.
- Kod ve arayüz metinleri Türkçe.

## Pull request açmadan önce

- En az iki farklı temada (ör. Siyah ve Açık Pembe) kontrol et.
- Gelir/gider ekleme, düzenleme, silme, bütçe limiti ve yedek/geri yükleme akışlarını dene.
- Mobil genişlikte (≈ 400 px) bozulma olmadığına bak.
- Değişikliği kısaca anlatan bir açıklama yaz.

## Fikir listesi

- Tekrarlayan işlemler (aylık kira, abonelikler)
- Para birimi seçimi
- Yıllık rapor görünümü
- Kategoriye göre arama ve filtre
- PWA desteği (çevrimdışı kurulum)
