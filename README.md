# 💰 Gelir Gider Takip

Gelir, gider ve bütçe takibi için **açık kaynak**, kurulum gerektirmeyen, tamamen tarayıcıda çalışan bir uygulama.
Sunucu yok, hesap yok, bağımlılık yok. Verilerin sadece senin tarayıcında kalır.

## Özellikler

- **Gelir / gider kaydı:** Kategori, tutar, tarih ve açıklama ile ekle, düzenle, sil.
- **Ana sayfa:** Toplam gelir, gider, kalan bütçe; harcama dağılımı (halka grafik), gelir/gider trendi (çizgi grafik) ve bütçe göstergeleri.
- **Bütçe limitleri:** Kategori bazında aylık limit koy; yarım daire göstergelerle takip et, %80'de uyarı, aşılınca alarm.
- **Raporlar:** Gelir/gider dağılımı, aylık gelir/gider çubukları, geçen aya göre kategori karşılaştırması, günlük harcama yoğunluğu (ısı haritası), aylık özet tablosu, CSV dışa aktarma.
- **Etkileşimli grafikler:** Üzerine gelince detay kutusu, halkada kategoriye tıklayınca o kategorinin işlemleri, açılış animasyonları (sistem "hareketi azalt" ayarına saygı duyar). Hepsi bağımlılıksız, elle çizilen SVG.
- **Kenar menü:** Çizgi ikonlar, gruplu menü, ay okları (‹ ›) ile hızlı dönem değiştirme, "Hızlı Ekle" penceresi, seçili aya ait kalan bütçe özeti, bütçe aşımı rozeti ve daraltılabilir (sadece ikon) görünüm.
- **Tamamen özelleştirilebilir tema:** Varsayılan koyu erik (mat mor vurgu). Hazır temalar (Erik, Erik Açık, Siyah, Amoled Siyah, Gece Mavisi, Koyu Pembe, Açık Pembe) + tüm renkleri canlı değiştirme (arka plan, yazı, vurgu, kenarlık, grafik renkleri).
- **Kendi kategorilerin:** Gelir ve gider kategorilerini ekle/kaldır.
- **Yedekleme:** Verileri JSON olarak indir, başka tarayıcıya/bilgisayara geri yükle.
- **Sıfır bağımlılık:** Saf HTML, CSS ve JavaScript. Grafikler elle çizilen SVG. İnternet gerekmez.

## Kullanım

En kolayı: `index.html` dosyasına çift tıkla, tarayıcıda açılır.

İstersen küçük bir yerel sunucuyla da çalıştırabilirsin:

```bash
python -m http.server 8000
# tarayıcıda: http://localhost:8000
```

> Veriler tarayıcının `localStorage` alanında saklanır. Dosyayı hep aynı tarayıcıdan aç ve
> tarayıcı verilerini temizlemeden önce **Ayarlar → Yedek indir** ile yedek al.

### Tek dosya olarak paylaşmak

CSS ve JS'i `index.html` içine gömüp tek bir dosya üretmek için:

```bash
python tools/build_single.py
# çıktı: dist/gelir-gider-takip.html
```

## Temayı özelleştirme

Uygulamada **Ayarlar → Tema** bölümünden her rengi canlı değiştirebilirsin; seçimlerin kaydedilir.
Varsayılan hazır temaları değiştirmek veya yenisini eklemek istersen `js/app.js` içindeki `PRESETS` nesnesine bak:

```js
"Benim Temam": {
  bg: "#101014", sidebar: "#16161c", card: "#1d1d25",
  text: "#e6e6ea", accent: "#4fb8a8", border: "#2b2b35",
  palet: ["#4fb8a8", "#6b8de3", "#b36bd6", "#e0568f", "#e0b34f", "#e07a56", "#8a8a96", "#f08cb2"]
}
```

Varsayılan kategoriler için aynı dosyadaki `DEF_CATS` nesnesini düzenleyebilirsin.

> Grafik renklerinde 1. renk genel vurgu, **5. renk (gelir / olumlu durum)** olarak kullanılır. Yeni tema eklerken 5. rengi arka planından belirgin biçimde ayır.

## Proje yapısı

```
index.html          Sayfa iskeleti
css/style.css       Tüm stiller (renkler CSS değişkenleriyle gelir)
js/app.js           Uygulama mantığı, sayfalar, grafikler, tema
tools/build_single.py   Tek dosyalık sürüm üretir (isteğe bağlı)
```

## Katkıda bulunma

Hata bildirimi, fikir ve pull request'ler memnuniyetle karşılanır. Ayrıntılar için [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisans

[MIT](LICENSE): özgürce kullanabilir, değiştirebilir ve dağıtabilirsin.
