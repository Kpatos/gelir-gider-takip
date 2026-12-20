// index.html için kapı: giriş yoksa login.html'e yollar, varsa kullanıcının verisini buluttan alıp uygulamayı başlatır.
// Veri: Firestore'da users/{uid} belgesi, alanlar: data (JSON metni) ve updatedAt.
import { auth, db, onAuthStateChanged, signOut, doc, getDoc, setDoc, serverTimestamp } from "./firebase-init.js";

const ESKI_ANAHTAR = "gelirGiderTakip_v1";   // hesapsız sürümün yerel verisi
let basladi = false;

const yukle = document.getElementById("ggYukle");
function yukleMesaj(metin, dugmeler = []) {
  yukle.textContent = metin;
  dugmeler.forEach(([ad, fn]) => {
    const b = document.createElement("button");
    b.className = "btn ghost"; b.type = "button"; b.textContent = ad; b.onclick = fn;
    yukle.appendChild(b);
  });
}

onAuthStateChanged(auth, async user => {
  if (!user) { location.replace("login.html"); return; }
  if (basladi) return;
  basladi = true;
  await baslat(user);
});

async function baslat(user) {
  yukleMesaj("Hesabın yükleniyor…");
  const anahtar = `${ESKI_ANAHTAR}_${user.uid}`;   // bu tarayıcıdaki önbellek, kullanıcıya özel
  const ref = doc(db, "users", user.uid);
  let bekleyen = null, zamanlayici = null, tekrarZamani = null;

  async function gonder() {
    if (bekleyen === null) return;
    const veri = bekleyen; bekleyen = null;
    try {
      await setDoc(ref, { data: veri, updatedAt: serverTimestamp() });
    } catch (e) {
      if (bekleyen === null) bekleyen = veri;   // daha yeni bir kayıt yoksa bunu tekrar dene
      if (window.toast) window.toast("Buluta kaydedilemedi, tekrar denenecek.", "err");
      clearTimeout(tekrarZamani); tekrarZamani = setTimeout(gonder, 5000);
      throw e;
    }
  }
  const hemen = () => { clearTimeout(zamanlayici); return gonder(); };

  try {
    const snap = await getDoc(ref);
    if (snap.exists() && typeof snap.data().data === "string") {
      localStorage.setItem(anahtar, snap.data().data);
    } else {
      // Bu hesapta bulutta veri yok: hesapsız sürümden kalan yerel veri varsa aktarmayı öner.
      let yerel = null;
      try { yerel = JSON.parse(localStorage.getItem(ESKI_ANAHTAR)); } catch (e) {}
      if (yerel && Array.isArray(yerel.tx) && yerel.tx.length &&
          confirm(`Bu tarayıcıda ${yerel.tx.length} kayıtlı işlem bulundu. Hesabına aktarılsın mı?`)) {
        localStorage.setItem(anahtar, JSON.stringify(yerel));
        bekleyen = JSON.stringify(yerel);
        await gonder();
      } else {
        localStorage.removeItem(anahtar);   // yeni hesap: temiz başla
      }
    }
  } catch (e) {
    console.error(e);
    basladi = false;
    yukleMesaj("Hesap verilerine ulaşılamadı. İnternetini kontrol et ya da Firestore kurallarının yayınlandığından emin ol.", [
      ["Tekrar dene", () => { basladi = true; baslat(user); }],
      ["Çıkış yap", () => signOut(auth)]
    ]);
    return;
  }

  window.GG_STORAGE_KEY = anahtar;
  window.onGGSave = S => {
    bekleyen = JSON.stringify(S);
    clearTimeout(zamanlayici); zamanlayici = setTimeout(() => gonder().catch(() => {}), 500);
  };
  window.GG = {
    user,
    async logout() {
      try { await hemen(); }
      catch (e) { if (!confirm("Son değişiklikler buluta kaydedilemedi. Yine de çıkış yapılsın mı?")) return; }
      localStorage.removeItem(anahtar);   // ortak bilgisayarda veri kalmasın
      await signOut(auth);                // ardından onAuthStateChanged login sayfasına yönlendirir
    }
  };
  // Sekme kapanırken / gizlenirken bekleyen kaydı hemen gönder.
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") hemen().catch(() => {}); });
  addEventListener("pagehide", () => { hemen().catch(() => {}); });

  await new Promise((ok, hata) => {
    const s = document.createElement("script");
    s.src = "js/app.js"; s.onload = ok; s.onerror = hata;
    document.body.appendChild(s);
  });
  document.body.classList.add("gg-hazir");
}
