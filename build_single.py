"""CSS ve JS'i index.html içine gömüp tek dosyalık sürüm üretir.

Kullanım (proje klasöründen):  python tools/build_single.py
Çıktı: dist/gelir-gider-takip.html
"""
import re
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent


def oku(yol):
    return (KOK / yol).read_text(encoding="utf-8")


def main():
    html = oku("index.html")
    css = oku("css/style.css")
    js = oku("js/app.js")

    # Değiştirme için lambda kullanılıyor: CSS/JS içindeki "\" gibi karakterler
    # düzenli ifade ters-eğik-çizgi dizisi olarak yorumlanmasın.
    html, n1 = re.subn(
        r'<link rel="stylesheet" href="css/style.css">',
        lambda _: f"<style>\n{css}</style>",
        html,
    )
    html, n2 = re.subn(
        r'<script src="js/app.js"></script>',
        lambda _: f"<script>\n{js}</script>",
        html,
    )
    if n1 != 1 or n2 != 1:
        raise SystemExit("index.html içinde css/js bağlantıları beklenen biçimde bulunamadı.")

    cikti = KOK / "dist" / "gelir-gider-takip.html"
    cikti.parent.mkdir(exist_ok=True)
    cikti.write_text(html, encoding="utf-8")
    print(f"Hazır: {cikti}")


if __name__ == "__main__":
    main()
