# 💰 Gelir Gider Takip

Gelir, gider ve bütçe takibi için **açık kaynak** bir uygulama.

> **Bu sürüm hesaplıdır.** Giriş **Firebase Authentication** ile yapılır, veriler **Firestore**'da kullanıcıya özel saklanır
> (herkes yalnızca kendi verisini görür). Bu yüzden Firebase SDK'sı ek bir bağımlılıktır ve internet gerekir.
> Hesapsız, bağımlılıksız ve tamamen yerel sürüm için ana daldaki (`main`) sürüme bak.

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

## Hesaplı sürümü kurma

1. [Firebase Console](https://console.firebase.google.com)'da bir proje aç, bir **Web uygulaması** kaydet ve `firebaseConfig` değerlerini `js/firebase-config.js` dosyasına yaz.
2. **Authentication → Sign-in method** bölümünde **E-posta/Şifre** ve **Google**'ı aç.
3. **Authentication → Settings → Authorized domains** listesine yayın adresini ekle (örneğin `kullanici.github.io`).
4. **Firestore Database**'i oluştur ve **Rules** sekmesine `firestore.rules` dosyasının içeriğini yapıştırıp yayınla. Bu adım verinin güvenliğini sağlar, atlama.
5. Dosyaları GitHub Pages'e yükle. `login.html` giriş sayfası, `index.html` uygulamadır; giriş yoksa uygulama seni otomatik olarak `login.html`'e yönlendirir.

Notlar:
- Tarayıcı ES modüllerini `file://` ile açılan sayfalarda engeller. Yerelde denemek için küçük bir sunucu kullan (aşağıda), ayrıca `localhost` adresini de Authorized domains listesine ekle.
- `firebaseConfig` değerleri gizli değildir, repoda durabilir. Erişimi kısıtlayan şey `firestore.rules` dosyasıdır.
- SDK sürümü yalnızca `js/firebase-init.js` içinde tutulur.
- Kayıt olmayı kapatmak istersen Firebase Console'da **Authentication → Settings → User actions** bölümünden kayıt oluşturmayı kapatabilirsin.
- Hesapsız sürümden gelen yerel veri, ilk girişte "hesabına aktarılsın mı?" sorusuyla taşınır.
- `tools/build_single.py` bu sürümde çalışmaz (modül ve Firebase bağlantısı tek dosyaya gömülmüyor).

Yerel sunucu:

```bash
python -m http.server 8000
# tarayıcıda: http://localhost:8000
```

> Veriler hesabına bağlı olarak Firestore'da saklanır; tarayıcıda yalnızca bir önbellek tutulur.
> Yine de ara sıra **Ayarlar → Yedek indir** ile yedek almanı öneririm.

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
index.html          Uygulama iskeleti (giriş yoksa login.html'e yönlendirir)
login.html          Giriş / kayıt sayfası
css/style.css       Tüm stiller (renkler CSS değişkenleriyle gelir)
js/app.js           Uygulama mantığı, sayfalar, grafikler, tema
js/auth.js          Uygulama kapısı ve buluta kaydetme
js/login-auth.js    Giriş sayfasının Firebase bağlantısı
js/firebase-init.js Firebase başlatma ve SDK sürümü
js/firebase-config.js  Firebase proje ayarları
firestore.rules     Firestore güvenlik kuralları
tools/build_single.py   (bu sürümde kullanılmaz)
```

## Katkıda bulunma

Hata bildirimi, fikir ve pull request'ler memnuniyetle karşılanır. Ayrıntılar için [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisans

[MIT](LICENSE): özgürce kullanabilir, değiştirebilir ve dağıtabilirsin.
