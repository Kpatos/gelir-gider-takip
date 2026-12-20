"use strict";
/* ============ Sabitler ============ */
const KEY = window.GG_STORAGE_KEY || "gelirGiderTakip_v1";   // hesaplı sürümde kullanıcıya özel anahtar (js/auth.js belirler)
const AYLAR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const RENK_KEYS = ["bg","sidebar","card","text","accent","border"];
const RENK_ETIKET = {bg:"Arka plan",sidebar:"Kenar çubuğu",card:"Kart / kutular",text:"Yazı",accent:"Vurgu",border:"Kenarlık"};
const DEF_CATS = {
  Gelir:["Maaş","Ek Gelir","Burs","Diğer"],
  Gider:["Kira","Yemek-İçme","Ulaşım","Fatura","Alışveriş","Eğlence","Sağlık","Diğer"]
};
const PRESETS = {
  "Erik (varsayılan)":{bg:"#121014",sidebar:"#17141b",card:"#1e1a24",text:"#ece8f1",accent:"#8c70bd",border:"#2f2a38",
    palet:["#8c70bd","#b79be0","#d7799f","#6b8de3","#5fb3a6","#e0b34f","#e07a56","#8f8a9c"]},
  "Erik Açık":{bg:"#faf8f5",sidebar:"#ffffff",card:"#ffffff",text:"#141218",accent:"#6a528f",border:"#e4dfec",
    palet:["#6a528f","#9b83c4","#c26a96","#4f74c9","#2f9e8f","#c9922e","#d06a45","#7b7686"]},
  "Siyah":{bg:"#0e0e10",sidebar:"#151518",card:"#1c1c20",text:"#e4e4e7",accent:"#e0568f",border:"#2c2c33",
    palet:["#e0568f","#f08cb2","#b36bd6","#6b8de3","#4fb8a8","#e0b34f","#e07a56","#8a8a96"]},
  "Amoled Siyah":{bg:"#000000",sidebar:"#080808",card:"#111113",text:"#dcdce0",accent:"#e0568f",border:"#222226",
    palet:["#e0568f","#f08cb2","#b36bd6","#6b8de3","#4fb8a8","#e0b34f","#e07a56","#8a8a96"]},
  "Gece Mavisi":{bg:"#0b1020",sidebar:"#11172b",card:"#172038",text:"#e2e8f5",accent:"#5b8def",border:"#25304f",
    palet:["#5b8def","#7fb0ff","#8e7cf0","#4fb8a8","#e0b34f","#e07a56","#d46a9a","#8a93ad"]},
  "Koyu Pembe":{bg:"#1a0f16",sidebar:"#24141e",card:"#2d1a26",text:"#f3dde8",accent:"#e0568f",border:"#43283a",
    palet:["#e0568f","#f08cb2","#f6b3cd","#c93f7a","#4fb8a8","#a8325f","#d97aa3","#8f6b7e"]},
  "Açık Pembe":{bg:"#fff5f9",sidebar:"#fde4ee",card:"#ffffff",text:"#3b1f2e",accent:"#e0568f",border:"#f3c4d8",
    palet:["#e0568f","#f08cb2","#f6b3cd","#c93f7a","#2f9e8f","#a8325f","#f9c6da","#d97aa3"]}
};
const VARSAYILAN = "Erik (varsayılan)";
const ESKI_TEMA_ADI = {"Siyah (varsayılan)":"Siyah"};   // eski yedeklerdeki tema adı

/* ============ Yardımcılar ============ */
const $ = (s, r = document) => r.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nf = new Intl.NumberFormat("tr-TR", {maximumFractionDigits:0});
const nfc = new Intl.NumberFormat("tr-TR", {notation:"compact", maximumFractionDigits:1});
const tl = n => (n < 0 ? "-" : "") + "₺" + nf.format(Math.abs(n));
const pad = n => String(n).padStart(2, "0");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const fmtDate = iso => iso.split("-").reverse().join(".");
const monthLabel = m => `${AYLAR[+m.slice(5,7)-1]} ${m.slice(2,4)}`;
const monthLong = m => `${AYLAR[+m.slice(5,7)-1]} ${m.slice(0,4)}`;
function lum(hex){ const n = parseInt(hex.slice(1),16); return (0.299*(n>>16) + 0.587*((n>>8)&255) + 0.114*(n&255))/255; }

/* ============ Durum ============ */
function fresh(){
  return {tx:[], budgets:{}, cats:clone(DEF_CATS), nextId:1,
          theme:Object.assign({preset:VARSAYILAN}, clone(PRESETS[VARSAYILAN]))};
}
function themeOk(t){
  return t && RENK_KEYS.every(k => /^#[0-9a-f]{6}$/i.test(t[k])) && Array.isArray(t.palet) &&
         t.palet.length === 8 && t.palet.every(c => /^#[0-9a-f]{6}$/i.test(c));
}
function load(){
  const s = fresh();
  try{
    const r = JSON.parse(localStorage.getItem(KEY));
    if(r && Array.isArray(r.tx)){
      s.tx = r.tx.filter(t => t && t.tarih && t.tutar > 0);
      if(r.budgets && typeof r.budgets === "object") s.budgets = r.budgets;
      if(r.cats && Array.isArray(r.cats.Gelir) && Array.isArray(r.cats.Gider)) s.cats = r.cats;
      if(themeOk(r.theme)){
        s.theme = r.theme;
        if(ESKI_TEMA_ADI[s.theme.preset]) s.theme.preset = ESKI_TEMA_ADI[s.theme.preset];
      }
      s.nextId = Math.max(r.nextId || 1, ...s.tx.map(t => t.id + 1), 1);
    }
  }catch(e){}
  return s;
}
let S = load();
let page = "home";
let ay = today().slice(0,7);
function save(){
  try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
  if(typeof window.onGGSave === "function") window.onGGSave(S);   // buluta gönder (js/auth.js)
}

/* ============ Tema ============ */
function applyTheme(){
  const t = S.theme, r = document.documentElement.style;
  RENK_KEYS.forEach(k => r.setProperty("--"+k, t[k]));
  t.palet.forEach((c,i) => r.setProperty("--p"+i, c));
  r.colorScheme = lum(t.bg) < 0.5 ? "dark" : "light";
}

/* ============ Hesaplar ============ */
const txOf = m => S.tx.filter(t => t.tarih.slice(0,7) === m);
const sum = (arr, tip) => arr.filter(t => t.tip === tip).reduce((a,t) => a + t.tutar, 0);
function byCat(arr, tip){
  const m = {}; arr.filter(t => t.tip === tip).forEach(t => m[t.kat] = (m[t.kat]||0) + t.tutar);
  return Object.entries(m).sort((a,b) => b[1]-a[1]);
}
const monthsAsc = () => [...new Set(S.tx.map(t => t.tarih.slice(0,7)))].sort();
function monthList(){
  const set = new Set(S.tx.map(t => t.tarih.slice(0,7)));
  set.add(today().slice(0,7)); set.add(ay);
  return [...set].sort().reverse();
}

/* ============ Grafikler (saf SVG, bağımlılıksız) ============ */
let uid = 0;
let selCat = null;   // halka grafikte seçili kategori: {tip, kat}
let hlWrap = null;   // üzerine gelinen halka grafik
const AY_ADI = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const prevMonth = m => { const d = new Date(+m.slice(0,4), +m.slice(5,7)-2, 1); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; };
const short = (s, n = 14) => s.length > n ? s.slice(0, n-1) + "…" : s;

/* Tooltip içeriği: data-tip özniteliğine HTML olarak konur (kullanıcı metni esc() ile temizlenir) */
const tipRow = (c, l, v) => `<div class="tr"><i style="background:${c}"></i><span>${esc(l)}</span><b>${v}</b></div>`;
const tipHtml = (title, rows) => `<div class="tt">${esc(title)}</div>${rows}`;
const tipAttr = (title, rows) => `data-tip="${esc(tipHtml(title, rows))}"`;

/* Eksen: "güzel" aralıklarla üst sınır ve çizgiler */
function niceStep(v){
  const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}
function axis(max){
  const step = niceStep(Math.max(max, 1) / 4);
  const n = Math.max(1, Math.ceil(max / step - 1e-9));
  return {step, n, top: step * n};
}
function gridSvg(ax, x0, x1, Y){
  let s = "";
  for(let k = 0; k <= ax.n; k++){
    const y = Y(k * ax.step);
    s += `<line class="gl${k ? "" : " base"}" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>` +
         `<text class="al" x="${x0-7}" y="${y+3.5}" text-anchor="end">${k ? nfc.format(k * ax.step) : "0"}</text>`;
  }
  return s;
}

/* Yumuşak eğri (monoton kübik): düşüşlerde sıfırın altına taşmaz */
function smooth(pts){
  const n = pts.length;
  if(n < 2) return "";
  const f = v => +v.toFixed(2);
  if(n === 2) return `M${f(pts[0][0])} ${f(pts[0][1])}L${f(pts[1][0])} ${f(pts[1][1])}`;
  const dx = [], m = [], t = [];
  for(let i = 0; i < n-1; i++){ dx[i] = pts[i+1][0] - pts[i][0]; m[i] = (pts[i+1][1] - pts[i][1]) / dx[i]; }
  t[0] = m[0]; t[n-1] = m[n-2];
  for(let i = 1; i < n-1; i++) t[i] = m[i-1] * m[i] <= 0 ? 0 : (m[i-1] + m[i]) / 2;
  for(let i = 0; i < n-1; i++){
    if(m[i] === 0){ t[i] = t[i+1] = 0; continue; }
    const a = t[i] / m[i], b = t[i+1] / m[i], s = a*a + b*b;
    if(s > 9){ const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i+1] = k * b * m[i]; }
  }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for(let i = 0; i < n-1; i++){
    d += `C${f(pts[i][0] + dx[i]/3)} ${f(pts[i][1] + t[i]*dx[i]/3)} ${f(pts[i+1][0] - dx[i]/3)} ${f(pts[i+1][1] - t[i+1]*dx[i]/3)} ${f(pts[i+1][0])} ${f(pts[i+1][1])}`;
  }
  return d;
}

/* ---- Halka grafik: üzerine gelince ortada detay, tıklayınca kategori filtresi ---- */
function donut(entries, tip){
  const total = entries.reduce((a,e) => a + e[1], 0);
  if(!total) return '<p class="empty">Bu dönem için kayıt yok.</p>';
  let off = 25, circles = "", legend = "";
  entries.forEach(([k,v], i) => {
    const p = v / total * 100, c = `var(--p${i%8})`;
    const len = Math.max(p - (entries.length > 1 ? 0.7 : 0), 0.01);
    const sel = selCat && selCat.tip === tip && selCat.kat === k;
    const meta = `data-i="${i}" data-act="pickCat" data-type="${esc(tip)}" data-kat="${esc(k)}" data-name="${esc(short(k))}" data-amt="${tl(v)}" data-pct="%${Math.round(p)}"`;
    circles += `<circle class="seg${sel ? " sel" : ""}" ${meta} cx="21" cy="21" r="15.9155" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${len} ${100-len}" stroke-dashoffset="${off}" style="animation-delay:${i*70}ms"/>`;
    off -= p;
    legend += `<li class="${sel ? "sel" : ""}" role="button" tabindex="0" ${meta}><i style="background:${c}"></i><span>${esc(k)}</span><b>%${Math.round(p)}</b><em>${tl(v)}</em></li>`;
  });
  return `<div class="donutwrap" data-total="${tl(total)}"><svg viewBox="0 0 42 42" class="donut">
    <circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--border)" stroke-width="6" opacity=".35"/>${circles}
    <text x="21" y="21.2" text-anchor="middle" class="dt1">${tl(total)}</text>
    <text x="21" y="25.2" text-anchor="middle" class="dt2">toplam</text></svg>
    <ul class="legend">${legend}</ul></div>`;
}
function catDetail(arr, tip){
  if(!selCat || selCat.tip !== tip) return "";
  const list = arr.filter(t => t.tip === tip && t.kat === selCat.kat).sort((a,b) => b.tarih.localeCompare(a.tarih) || b.id - a.id);
  if(!list.length) return "";
  const rows = list.map(t => `<tr><td>${fmtDate(t.tarih)}</td><td>${t.acik ? esc(t.acik) : '<span class="muted">—</span>'}</td><td class="num">${tl(t.tutar)}</td></tr>`).join("");
  return `<div class="detail"><div class="row" style="justify-content:space-between">
    <h4 style="margin:0">${esc(selCat.kat)} · ${list.length} işlem · ${tl(list.reduce((a,t) => a + t.tutar, 0))}</h4>
    <button class="btn ghost sm" data-act="clearCat">Filtreyi kaldır</button></div>
    <div class="tablewrap"><table><thead><tr><th>Tarih</th><th>Açıklama</th><th class="num">Tutar</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function donutHover(wrap, el){
  const i = el ? el.dataset.i : null;
  wrap.classList.toggle("has-hl", i !== null);
  wrap.querySelectorAll("[data-i]").forEach(n => n.classList.toggle("hl", i !== null && n.dataset.i === i));
  const t1 = wrap.querySelector(".dt1"), t2 = wrap.querySelector(".dt2");
  if(!t1 || !t2) return;
  if(el){ t1.textContent = el.dataset.amt; t2.textContent = `${el.dataset.name} · ${el.dataset.pct}`; }
  else { t1.textContent = wrap.dataset.total; t2.textContent = "toplam"; }
}

/* ---- Çizgi grafik (alan dolgulu, üzerine gelince dikey çizgi + detay) ---- */
function lineChart(months, series){
  if(!months.length) return '<p class="empty">Henüz veri yok.</p>';
  const id = ++uid, W = 440, H = 240, pl = 44, pr = 16, pt = 14, pb = 30, n = months.length;
  const ax = axis(Math.max(...series.flatMap(s => s.vals), 1));
  const iw = W - pl - pr;
  const X = i => n === 1 ? pl + iw/2 : pl + iw * i / (n-1);
  const Y = v => pt + (H - pt - pb) * (1 - v / ax.top);
  const base = Y(0), colw = n === 1 ? iw : iw / (n-1);
  let defs = "", paths = "", cols = "", xl = "";
  series.forEach((s, si) => {
    defs += `<linearGradient id="lg${id}_${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${s.color};stop-opacity:.32"/><stop offset="1" style="stop-color:${s.color};stop-opacity:0"/></linearGradient>`;
    if(n > 1){
      const d = smooth(s.vals.map((v,i) => [X(i), Y(v)]));
      paths += `<path class="area" d="${d}L${X(n-1)} ${base}L${X(0)} ${base}Z" fill="url(#lg${id}_${si})"/>` +
               `<path class="ln" pathLength="1" d="${d}" stroke="${s.color}"/>`;
    }
  });
  months.forEach((m, i) => {
    const x = X(i), x0 = Math.max(0, x - colw/2), x1 = Math.min(W, x + colw/2);
    let rows = series.map(s => tipRow(s.color, s.name, tl(s.vals[i]))).join("");
    if(series.length === 2) rows += `<div class="tr net"><span>Net</span><b>${tl(series[0].vals[i] - series[1].vals[i])}</b></div>`;
    cols += `<g class="col"><rect class="hit" x="${x0}" y="${pt}" width="${x1-x0}" height="${H-pt-pb}" ${tipAttr(monthLong(m), rows)}/>` +
            `<line class="guide" x1="${x}" x2="${x}" y1="${pt}" y2="${base}"/>` +
            series.map(s => `<circle class="dot" cx="${x}" cy="${Y(s.vals[i])}" r="3.2" fill="${s.color}"/>`).join("") + `</g>`;
    if((n - 1 - i) % 2 === 0 || n <= 6) xl += `<text class="al" x="${x}" y="${H-pb+17}" text-anchor="middle">${monthLabel(m)}</text>`;
  });
  const key = series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("");
  return `<div class="key">${key}</div><svg viewBox="0 0 ${W} ${H}" class="chart"><defs>${defs}</defs>${gridSvg(ax, pl, W-pr, Y)}${paths}${cols}${xl}</svg>`;
}

/* ---- Gruplu çubuk: aylık gelir / gider ---- */
function barsGroup(months, gel, gid){
  if(!months.length) return '<p class="empty">Henüz veri yok.</p>';
  const W = 900, H = 290, pl = 52, pr = 12, pt = 14, pb = 32, n = months.length;   // tam genişlikte kullanılır, geniş çizim alanı
  const ax = axis(Math.max(...gel, ...gid, 1)), iw = W - pl - pr, band = iw / n;
  const Y = v => pt + (H - pt - pb) * (1 - v / ax.top), base = Y(0), bw = Math.min(34, band * 0.3);
  let s = "";
  months.forEach((m, i) => {
    const cx = pl + band * (i + 0.5);
    const rows = tipRow("var(--p4)", "Gelir", tl(gel[i])) + tipRow("var(--accent)", "Gider", tl(gid[i])) +
                 `<div class="tr net"><span>Net</span><b>${tl(gel[i] - gid[i])}</b></div>`;
    s += `<g class="col"><rect class="hit" x="${cx-band/2}" y="${pt}" width="${band}" height="${H-pt-pb}" ${tipAttr(monthLong(m), rows)}/>`;
    [[gel[i], "var(--p4)", cx - bw - 1.5], [gid[i], "var(--accent)", cx + 1.5]].forEach(([v, c, bx], k) => {
      s += `<rect class="gbar" x="${bx}" y="${Y(v)}" width="${bw}" height="${Math.max(base - Y(v), 0)}" rx="3" fill="${c}" style="animation-delay:${i*50 + k*30}ms"/>`;
    });
    s += `</g>`;
    if((n - 1 - i) % 2 === 0 || n <= 6) s += `<text class="al" x="${cx}" y="${H-pb+17}" text-anchor="middle">${monthLabel(m)}</text>`;
  });
  return `<div class="key"><span><i style="background:var(--p4)"></i>Gelir</span><span><i style="background:var(--accent)"></i>Gider</span></div>
    <svg viewBox="0 0 ${W} ${H}" class="chart">${gridSvg(ax, pl, W-pr, Y)}${s}</svg>`;
}

/* ---- Yatay çubuklar: kategori karşılaştırması (geçen aya göre) ---- */
function hbars(entries, prev){
  if(!entries.length) return '<p class="empty">Bu dönemde gider yok.</p>';
  const total = entries.reduce((a,e) => a + e[1], 0);
  const max = Math.max(...entries.map(e => e[1]), ...entries.map(e => prev[e[0]] || 0), 1);
  const key = `<div class="key"><span><i style="background:var(--accent)"></i>Bu ay</span><span><i class="mk"></i>Geçen ay</span></div>`;
  return key + entries.map(([k, v], i) => {
    const p = prev[k] || 0, c = `var(--p${i%8})`;
    let d = " · geçen ay harcama yok";
    if(p > 0){
      const ch = (v - p) / p * 100;
      d = Math.abs(ch) < 1 ? " · geçen ayla aynı" : ` · <span class="${ch > 0 ? "up" : "down"}">${ch > 0 ? "▲" : "▼"} %${Math.round(Math.abs(ch))}</span> geçen aya göre`;
    }
    const rows = tipRow(c, "Bu ay", tl(v)) + tipRow("var(--text)", "Geçen ay", tl(p));
    return `<div class="hb" ${tipAttr(k, rows)}><div class="hbtop"><span>${esc(k)}</span><b>${tl(v)}</b></div>
      <div class="hbtrack"><span class="hbfill" style="width:${v/max*100}%;background:${c};animation-delay:${i*60}ms"></span>${p > 0 ? `<span class="hbprev" style="left:calc(${p/max*100}% - 1px)"></span>` : ""}</div>
      <small>%${Math.round(v/total*100)} pay${d}</small></div>`;
  }).join("");
}

/* ---- Isı haritası: günlük harcama yoğunluğu ---- */
function heat(arr, m){
  const y = +m.slice(0,4), mo = +m.slice(5,7), days = new Date(y, mo, 0).getDate();
  const off = (new Date(y, mo-1, 1).getDay() + 6) % 7;
  const sumD = {}, cnt = {};
  arr.filter(t => t.tip === "Gider").forEach(t => { const d = +t.tarih.slice(8,10); sumD[d] = (sumD[d] || 0) + t.tutar; cnt[d] = (cnt[d] || 0) + 1; });
  const max = Math.max(0, ...Object.values(sumD));
  if(!max) return '<p class="empty">Bu dönemde gider yok.</p>';
  let cells = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map(d => `<div class="hd">${d}</div>`).join("");
  for(let i = 0; i < off; i++) cells += '<div class="hc blank"></div>';
  const td = today();
  for(let d = 1; d <= days; d++){
    const v = sumD[d] || 0, iso = `${m}-${pad(d)}`;
    const extra = v ? ` ${tipAttr(`${d} ${AY_ADI[mo-1]}`, tipRow("var(--accent)", `${cnt[d]} işlem`, tl(v)))} style="background:color-mix(in srgb,var(--accent) ${Math.round(24 + 66*v/max)}%,var(--card))"` : "";
    cells += `<div class="hc${v ? " on" : ""}${iso === td ? " today" : ""}"${extra}>${d}</div>`;
  }
  return `<div class="heat">${cells}</div><div class="key" style="margin-top:12px"><span>az</span><span class="ramp"></span><span>çok</span></div>`;
}

/* ---- Yarım daire bütçe göstergesi ---- */
function gauge(r, removable){
  const pct = Math.min(r.oran, 1) * 100, o = Math.round(r.oran * 100);
  const col = r.oran >= 1 ? "var(--danger)" : r.oran >= 0.8 ? "var(--warn)" : "var(--p4)";
  const c = Math.cos(Math.PI * 0.8), s = Math.sin(Math.PI * 0.8);   // %80 uyarı işareti
  const tick = `<line class="gtick" x1="${(50-36*c).toFixed(2)}" y1="${(50-36*s).toFixed(2)}" x2="${(50-44*c).toFixed(2)}" y2="${(50-44*s).toFixed(2)}"/>`;
  const left = r.limit - r.harcanan;
  return `<div class="gcard"><svg viewBox="0 0 100 56" class="gauge">
      <path class="gtrack" pathLength="100" d="M10 50A40 40 0 0 1 90 50"/>
      <path class="gfill" pathLength="100" d="M10 50A40 40 0 0 1 90 50" style="stroke:${col};stroke-dasharray:${pct} 100;stroke-linecap:${pct > 0 ? "round" : "butt"}"/>
      ${tick}<text class="gt1" x="50" y="46">%${o}</text></svg>
    <div class="gname">${esc(r.kat)}</div><div class="gsub">${tl(r.harcanan)} / ${tl(r.limit)}</div>
    <div class="gleft" style="color:${r.oran >= 1 ? "var(--danger)" : "var(--muted)"}">${left >= 0 ? `${tl(left)} kaldı` : `${tl(-left)} aşıldı`}</div>
    ${removable ? `<button class="btn ghost sm" data-act="rmBudget" data-kat="${esc(r.kat)}">Limiti kaldır</button>` : ""}</div>`;
}

/* ---- Rakamların sayarak yükselmesi ---- */
function countUp(){
  if(typeof requestAnimationFrame !== "function" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  document.querySelectorAll("[data-count]").forEach(el => {
    const to = +el.dataset.count, t0 = performance.now(), dur = 650;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = tl(to * (1 - Math.pow(1 - k, 3)));
      if(k < 1) requestAnimationFrame(step); else el.textContent = tl(to);
    };
    requestAnimationFrame(step);
  });
}

/* ============ Bütçe ============ */
function budgetRows(arr){
  const spent = Object.fromEntries(byCat(arr, "Gider"));
  return Object.entries(S.budgets).map(([k,limit]) => {
    const h = spent[k] || 0;
    return {kat:k, harcanan:h, limit, oran:h/limit};
  }).sort((a,b) => b.oran - a.oran);
}
function warnings(arr){
  return budgetRows(arr).map(r => {
    if(r.oran >= 1) return `<div class="alert err">🚨 <b>${esc(r.kat)}</b> bütçesi aşıldı: ${tl(r.harcanan)} / ${tl(r.limit)}</div>`;
    if(r.oran >= 0.8) return `<div class="alert">⚠️ <b>${esc(r.kat)}</b> bütçesinin %${Math.round(r.oran*100)}'ine ulaştın: ${tl(r.harcanan)} / ${tl(r.limit)}</div>`;
    return "";
  }).join("");
}

/* ============ Sayfalar ============ */
const metric = (ad, v, neg) => `<div class="metric${neg?" neg":""}"><small>${ad}</small><b data-count="${v}">${tl(v)}</b></div>`;

const pages = {
  home(){
    const arr = txOf(ay), g = sum(arr,"Gelir"), x = sum(arr,"Gider"), k = g - x;
    const ms = monthsAsc().slice(-12);
    const gauges = budgetRows(arr).slice(0, 4);
    return `<h1>Ana Sayfa</h1>
      <div class="cards">${metric("Toplam Gelir",g)}${metric("Toplam Gider",x)}${metric("Kalan Bütçe",k,k<0)}</div>
      ${warnings(arr)}
      <div class="grid2">
        <section class="panel"><h3>Aylık Harcama Dağılımı · ${monthLong(ay)}</h3>${donut(byCat(arr,"Gider"),"Gider")}${catDetail(arr,"Gider")}</section>
        <section class="panel"><h3>Gelir / Gider Trendi</h3>${lineChart(ms,[
          {name:"Gelir", color:"var(--p4)", vals:ms.map(m => sum(txOf(m),"Gelir"))},
          {name:"Gider", color:"var(--accent)", vals:ms.map(m => sum(txOf(m),"Gider"))}])}</section>
      </div>
      ${gauges.length ? `<section class="panel"><h3>Bütçe Durumu · ${monthLong(ay)}</h3><div class="gauges">${gauges.map(r => gauge(r)).join("")}</div></section>` : ""}`;
  },
  add(tip){
    const cats = S.cats[tip];
    return `<h1>${tip} Ekle</h1>
      <section class="panel"><form class="f" data-form="add" data-tur="${tip}">
        <label class="fld">Kategori<select name="kat">${cats.map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
        <label class="fld">Tutar (₺)<input type="number" name="tutar" min="0.01" step="0.01" required placeholder="0,00"></label>
        <label class="fld">Tarih<input type="date" name="tarih" value="${today()}" required></label>
        <label class="fld">Açıklama (isteğe bağlı)<input type="text" name="acik" maxlength="120"></label>
        <div><button class="btn" type="submit">${tip} Kaydet</button></div>
      </form></section>`;
  },
  gelir(){ return pages.add("Gelir"); },
  gider(){ return pages.add("Gider"); },
  islemler(){
    const arr = txOf(ay).sort((a,b) => b.tarih.localeCompare(a.tarih) || b.id - a.id);
    const rows = arr.map(t => `<tr>
      <td>${fmtDate(t.tarih)}</td>
      <td><span class="pill ${t.tip==="Gelir"?"g":"x"}">${t.tip}</span></td>
      <td>${esc(t.kat)}</td><td class="num">${tl(t.tutar)}</td><td>${esc(t.acik)}</td>
      <td class="num"><button class="btn ghost sm" data-act="edit" data-id="${t.id}">Düzenle</button>
          <button class="btn ghost sm" data-act="del" data-id="${t.id}">Sil</button></td></tr>`).join("");
    return `<h1>İşlemler · ${monthLong(ay)}</h1><section class="panel">
      ${arr.length ? `<div class="tablewrap"><table><thead><tr><th>Tarih</th><th>Tip</th><th>Kategori</th><th class="num">Tutar</th><th>Açıklama</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
                   : '<p class="empty">Bu dönemde işlem yok.</p>'}</section>`;
  },
  butce(){
    const arr = txOf(ay), rows = budgetRows(arr);
    return `<h1>Bütçe Limitleri</h1>
      <section class="panel"><form class="f" data-form="budget">
        <label class="fld">Gider kategorisi<select name="kat">${S.cats.Gider.map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
        <label class="fld">Aylık limit (₺)<input type="number" name="limit" min="1" step="1" required></label>
        <div><button class="btn" type="submit">Limiti Kaydet</button></div>
      </form></section>
      <section class="panel"><h3>${monthLong(ay)} durumu</h3>
        ${rows.length ? `<div class="gauges">${rows.map(r => gauge(r, true)).join("")}</div>`
                      : '<p class="empty">Henüz limit belirlemedin.</p>'}
      </section>${warnings(arr)}`;
  },
  raporlar(){
    const arr = txOf(ay);
    const ms = monthsAsc();
    const gm = ms.slice(-12);
    const prevArr = txOf(prevMonth(ay));
    const prevCat = Object.fromEntries(byCat(prevArr, "Gider"));
    const tbl = [...ms].reverse().map(m => { const g = sum(txOf(m),"Gelir"), x = sum(txOf(m),"Gider");
      return `<tr><td>${monthLong(m)}</td><td class="num">${tl(g)}</td><td class="num">${tl(x)}</td><td class="num">${tl(g-x)}</td></tr>`; }).join("");
    return `<h1>Raporlar</h1>
      <div class="grid2">
        <section class="panel"><h3>${monthLong(ay)} Gider Dağılımı</h3>${donut(byCat(arr,"Gider"),"Gider")}${catDetail(arr,"Gider")}</section>
        <section class="panel"><h3>${monthLong(ay)} Gelir Dağılımı</h3>${donut(byCat(arr,"Gelir"),"Gelir")}${catDetail(arr,"Gelir")}</section>
      </div>
      <section class="panel"><h3>Aylık Gelir / Gider</h3>${barsGroup(gm, gm.map(m => sum(txOf(m),"Gelir")), gm.map(m => sum(txOf(m),"Gider")))}</section>
      <div class="grid2">
        <section class="panel"><h3>Kategori Karşılaştırması · ${monthLong(ay)}</h3>${hbars(byCat(arr,"Gider"), prevCat)}</section>
        <section class="panel"><h3>Günlük Harcama Yoğunluğu · ${monthLong(ay)}</h3>${heat(arr, ay)}</section>
      </div>
      <section class="panel"><h3>Aylık Özet</h3>${ms.length ? `<div class="tablewrap"><table><thead><tr><th>Ay</th><th class="num">Gelir</th><th class="num">Gider</th><th class="num">Net</th></tr></thead><tbody>${tbl}</tbody></table></div>` : '<p class="empty">Rapor için önce işlem ekle.</p>'}
        <div class="row" style="margin-top:16px"><button class="btn" data-act="csv">Tüm işlemleri CSV indir</button></div></section>`;
  },
  ayarlar(){
    const t = S.theme;
    const catBlock = tip => `<h4>${tip} kategorileri</h4>
      <div class="chips">${S.cats[tip].map(c => `<span class="chip">${esc(c)}<button title="Kaldır" data-act="rmCat" data-tur="${tip}" data-kat="${esc(c)}">×</button></span>`).join("")}</div>
      <form class="row" data-form="addCat" data-tur="${tip}"><input type="text" name="kat" placeholder="Yeni kategori" maxlength="30" required style="max-width:240px"><button class="btn sm" type="submit">Ekle</button></form>`;
    return `<h1>Ayarlar</h1>
      <section class="panel"><h3>🎨 Tema</h3>
        <label class="fld" style="max-width:300px">Hazır tema
          <select id="presetSel">${[...Object.keys(PRESETS),"Özel"].map(n => `<option${n===t.preset?" selected":""}>${esc(n)}</option>`).join("")}</select></label>
        <div class="colors">${RENK_KEYS.map(k => `<label class="clr"><input type="color" data-color="${k}" value="${t[k]}"><span>${RENK_ETIKET[k]}</span></label>`).join("")}</div>
        <h4>Grafik renkleri</h4>
        <div class="colors pal">${t.palet.map((c,i) => `<label class="clr"><input type="color" data-pal="${i}" value="${c}"><span>${i+1}</span></label>`).join("")}</div>
        <button class="btn ghost" data-act="resetTheme">Varsayılana sıfırla</button></section>
      <section class="panel"><h3>🏷️ Kategoriler</h3>${catBlock("Gider")}${catBlock("Gelir")}</section>
      <section class="panel"><h3>💾 Veri</h3>
        <p style="color:var(--muted);margin-top:0">Veriler hesabına bağlı olarak bulutta saklanır, istediğin cihazdan giriş yapınca aynı veriyi görürsün. Yine de ara sıra yedek almanı öneririm.</p>
        <div class="row"><button class="btn" data-act="exportJson">Yedek indir (.json)</button>
          <button class="btn ghost" data-act="importJson">Yedekten geri yükle</button>
          <button class="btn ghost" data-act="wipe" style="margin-left:auto">Tüm verileri sil</button></div></section>`;
  }
};
/* ============ Kenar menü ============ */
const ICONS = {
  home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5.5h4V20"/>',
  in:'<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  out:'<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 20h14"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".6"/>',
  chart:'<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V8M18 16v-6"/>',
  sliders:'<path d="M4 7h9.5M18.5 7H20M4 12h3.5M12.5 12H20M4 17h11.5M20.5 17H20"/><circle cx="16" cy="7" r="2.3"/><circle cx="10" cy="12" r="2.3"/><circle cx="18" cy="17" r="2.3"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  panel:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  wallet:'<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H18v3"/><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M16.5 14h.01"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'
};
const icon = (n, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const NAV_GROUPS = [
  ["Genel",  [["home","home","Ana Sayfa"]]],
  ["Kayıt",  [["gelir","in","Gelir Ekle"],["gider","out","Gider Ekle"],["islemler","list","İşlemler"]]],
  ["Analiz", [["butce","target","Bütçe Limitleri"],["raporlar","chart","Raporlar"]]],
  ["Sistem", [["ayarlar","sliders","Ayarlar"]]]
];
const UIKEY = "gelirGiderTakip_ui";   // sadece arayüz tercihi (yedeğe girmez)
let collapsed = false;
try{ collapsed = JSON.parse(localStorage.getItem(UIKEY) || "{}").collapsed === true; }catch(e){}
function saveUi(){ try{ localStorage.setItem(UIKEY, JSON.stringify({collapsed})); }catch(e){} }

function renderSide(){
  const arr = txOf(ay), g = sum(arr,"Gelir"), x = sum(arr,"Gider"), k = g - x;
  const rows = budgetRows(arr), worst = rows.length ? rows[0].oran : 0;
  const badge = worst >= 1 ? "err" : worst >= 0.8 ? "warn" : "";
  const yy = ay.slice(0,4), mm = +ay.slice(5,7);
  const mFull = `${AY_ADI[mm-1]} ${yy}`, mTiny = `${AY_ADI[mm-1].slice(0,3)} ${yy.slice(2)}`;
  const pct = g > 0 ? x / g : (x > 0 ? 1.5 : 0);
  const note = g > 0 ? (pct > 1 ? "Harcama gelirini aştı" : `Gelirin %${Math.round(pct*100)}'i harcandı`) : (x > 0 ? "Bu ay gelir kaydı yok" : "Bu ay henüz kayıt yok");
  const nav = NAV_GROUPS.map(([grp, items]) => `<div class="grp">${grp}</div>` + items.map(([id, ic, ad]) => {
    const b = id === "butce" && badge ? `<span class="badge ${badge}" title="${badge === "err" ? "Bütçe aşıldı" : "Bütçe limitine yaklaşıldı"}"></span>` : "";
    return `<button class="nav${id === page ? " on" : ""}" data-act="go" data-page="${id}" title="${ad}"${id === page ? ' aria-current="page"' : ""}>${icon(ic)}<span class="lbl">${ad}</span>${b}</button>`;
  }).join("")).join("") +
    (window.GG ? `<button class="nav" data-act="logout" title="Çıkış yap · ${esc(window.GG.user.email || "")}">${icon("logout")}<span class="lbl">Çıkış yap</span></button>` : "");
  const opts = monthList().map(m => `<option value="${m}"${m === ay ? " selected" : ""}>${AY_ADI[+m.slice(5,7)-1]} ${m.slice(0,4)}</option>`).join("");
  $("#side").innerHTML = `
    <div class="brand"><span class="logo">${icon("wallet","")}</span><div class="lbl"><b>Gelir Gider</b><small>Takip</small></div></div>
    <button class="quick" data-act="quick" title="Hızlı Ekle">${icon("plus")}<span class="lbl">Hızlı Ekle</span></button>
    <div class="mswitch">
      <button class="mbtn" data-act="mprev" title="Önceki ay" aria-label="Önceki ay">${icon("left","")}</button>
      <label class="mlabel" title="${mFull}"><span class="mtxt">${mFull}</span><select id="ay" aria-label="Dönem">${opts}</select></label>
      <button class="mbtn" data-act="mnext" title="Sonraki ay" aria-label="Sonraki ay">${icon("right","")}</button>
    </div>
    <div class="mtiny">${mTiny}</div>
    <nav>${nav}</nav>
    <div class="summary">
      <div class="sl">Kalan bütçe · ${AY_ADI[mm-1]}</div>
      <div class="sv${k < 0 ? " neg" : ""}">${tl(k)}</div>
      <div class="sbar${pct >= 1 ? " over" : ""}"><span style="width:${Math.min(pct,1)*100}%"></span></div>
      <div class="ss">${note}</div>
    </div>
    <button class="collapse" data-act="toggleSide" title="${collapsed ? "Menüyü genişlet" : "Menüyü daralt"}" aria-label="${collapsed ? "Menüyü genişlet" : "Menüyü daralt"}">${icon("panel")}<span class="lbl">Menüyü daralt</span></button>`;
  document.querySelector(".app").classList.toggle("collapsed", collapsed);
}

function render(opts = {}){
  hlWrap = null;
  const tp = $("#tip"); if(tp) tp.style.display = "none";
  renderSide();
  const main = $("#main");
  main.classList.toggle("still", !!opts.still);   // seçim değişince animasyon yeniden oynamasın
  main.innerHTML = pages[page]();
  if(!opts.still) countUp();
}

/* ============ Bildirim / dosya ============ */
function toast(msg, tur = ""){
  const el = document.createElement("div");
  el.className = "t " + tur; el.textContent = msg;
  $("#toast").appendChild(el); setTimeout(() => el.remove(), 4200);
}
function download(ad, icerik, tip){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([icerik], {type:tip}));
  a.download = ad; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function budgetToast(kat, tarih){
  const lim = S.budgets[kat]; if(!lim) return;
  const h = txOf(tarih.slice(0,7)).filter(t => t.tip==="Gider" && t.kat===kat).reduce((a,t) => a+t.tutar, 0);
  if(h >= lim) toast(`🚨 ${kat} bütçesi aşıldı: ${tl(h)} / ${tl(lim)}`, "err");
  else if(h >= lim*0.8) toast(`⚠️ ${kat} bütçesinin %${Math.round(h/lim*100)}'ine ulaştın`, "warn");
}

/* ============ Etkileşim ============ */
function shiftMonth(d){
  const x = new Date(+ay.slice(0,4), +ay.slice(5,7) - 1 + d, 1);
  ay = `${x.getFullYear()}-${pad(x.getMonth() + 1)}`; selCat = null; render();
}
function openQuick(tip){
  $("#dlg").innerHTML = `<h3>Hızlı Ekle</h3>
    <form class="f" style="max-width:none" data-form="quick">
      <input type="hidden" name="tip" value="${tip}">
      <div class="segc"><button type="button" data-act="qtip" data-qtip="Gider"${tip === "Gider" ? ' class="on"' : ""}>Gider</button><button type="button" data-act="qtip" data-qtip="Gelir"${tip === "Gelir" ? ' class="on"' : ""}>Gelir</button></div>
      <label class="fld">Kategori<select name="kat" id="qKat">${S.cats[tip].map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
      <label class="fld">Tutar (₺)<input type="number" name="tutar" id="qTutar" min="0.01" step="0.01" required placeholder="0,00"></label>
      <label class="fld">Tarih<input type="date" name="tarih" value="${today()}" required></label>
      <label class="fld">Açıklama (isteğe bağlı)<input type="text" name="acik" maxlength="120"></label>
      <div class="row"><button class="btn" type="submit">Kaydet</button><button class="btn ghost" type="button" data-act="closeDlg">Vazgeç</button></div>
    </form>`;
  $("#dlg").showModal();
  setTimeout(() => { const t = $("#qTutar"); if(t) t.focus(); }, 30);
}
function openEdit(id){
  const t = S.tx.find(x => x.id === id); if(!t) return;
  const opts = (tip, cur) => { const l = [...S.cats[tip]]; if(!l.includes(cur)) l.push(cur);
    return l.map(c => `<option${c===cur?" selected":""}>${esc(c)}</option>`).join(""); };
  $("#dlg").innerHTML = `<h3>İşlemi düzenle</h3>
    <form class="f" style="max-width:none" data-form="edit" data-id="${id}">
      <label class="fld">Tip<select name="tip" id="dlgTip"><option${t.tip==="Gelir"?" selected":""}>Gelir</option><option${t.tip==="Gider"?" selected":""}>Gider</option></select></label>
      <label class="fld">Kategori<select name="kat" id="dlgKat">${opts(t.tip, t.kat)}</select></label>
      <label class="fld">Tutar (₺)<input type="number" name="tutar" min="0.01" step="0.01" value="${t.tutar}" required></label>
      <label class="fld">Tarih<input type="date" name="tarih" value="${t.tarih}" required></label>
      <label class="fld">Açıklama<input type="text" name="acik" value="${esc(t.acik)}" maxlength="120"></label>
      <div class="row"><button class="btn" type="submit">Güncelle</button><button class="btn ghost" type="button" data-act="closeDlg">Vazgeç</button></div>
    </form>`;
  $("#dlg").showModal();
}

const acts = {
  go(b){ page = b.dataset.page; selCat = null; render(); window.scrollTo(0,0); },
  mprev(){ shiftMonth(-1); },
  mnext(){ shiftMonth(1); },
  toggleSide(){ collapsed = !collapsed; saveUi(); renderSide(); },
  logout(){ if(window.GG) window.GG.logout(); },
  quick(){ openQuick("Gider"); },
  qtip(b){
    const f = b.closest("form"), tip = b.dataset.qtip;
    f.elements.tip.value = tip;
    f.querySelectorAll(".segc button").forEach(x => x.classList.toggle("on", x === b));
    $("#qKat").innerHTML = S.cats[tip].map(c => `<option>${esc(c)}</option>`).join("");
  },
  pickCat(b){
    const tip = b.dataset.type, kat = b.dataset.kat;
    selCat = selCat && selCat.tip === tip && selCat.kat === kat ? null : {tip, kat};
    render({still:true});
  },
  clearCat(){ selCat = null; render({still:true}); },
  edit(b){ openEdit(+b.dataset.id); },
  del(b){
    const t = S.tx.find(x => x.id === +b.dataset.id); if(!t) return;
    if(!confirm(`${fmtDate(t.tarih)} · ${t.kat} · ${tl(t.tutar)} silinsin mi?`)) return;
    S.tx = S.tx.filter(x => x.id !== t.id); save(); render(); toast("Silindi.");
  },
  closeDlg(){ $("#dlg").close(); },
  rmBudget(b){ delete S.budgets[b.dataset.kat]; save(); render(); },
  rmCat(b){
    const l = S.cats[b.dataset.tur];
    if(l.length <= 1) return toast("En az bir kategori kalmalı.", "err");
    S.cats[b.dataset.tur] = l.filter(c => c !== b.dataset.kat); save(); render();
  },
  resetTheme(){ S.theme = Object.assign({preset:VARSAYILAN}, clone(PRESETS[VARSAYILAN])); applyTheme(); save(); render(); },
  csv(){
    const q = v => `"${String(v ?? "").replace(/"/g,'""')}"`;
    const rows = [["Tarih","Tip","Kategori","Tutar","Açıklama"].map(q).join(";")]
      .concat([...S.tx].sort((a,b) => a.tarih.localeCompare(b.tarih)).map(t => [fmtDate(t.tarih),t.tip,t.kat,String(t.tutar).replace(".",","),t.acik].map(q).join(";")));
    download("islemler.csv", "﻿" + rows.join("\r\n"), "text/csv;charset=utf-8");
  },
  exportJson(){ download(`gelir-gider-yedek-${today()}.json`, JSON.stringify(S, null, 2), "application/json"); },
  importJson(){ $("#importFile").click(); },
  wipe(){
    if(!confirm("Tüm işlemler, limitler ve ayarlar silinecek. Emin misin?")) return;
    if(!confirm("Bu işlem geri alınamaz. Gerçekten silinsin mi?")) return;
    S = fresh(); applyTheme(); save(); render(); toast("Tüm veriler silindi.");
  }
};
document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if(b) acts[b.dataset.act]?.(b); });
document.addEventListener("keydown", e => {
  const el = e.target;
  if((e.key === "Enter" || e.key === " ") && el.matches && el.matches("[role=button][data-act]")){ e.preventDefault(); el.click(); }
});

/* ---- Tooltip + halka grafik vurgusu (olay delegasyonu) ---- */
function placeTip(e){
  const t = $("#tip"), pad = 14, r = t.getBoundingClientRect();
  let x = e.clientX + pad, y = e.clientY + pad;
  if(x + r.width > innerWidth - 8) x = e.clientX - r.width - pad;
  if(y + r.height > innerHeight - 8) y = e.clientY - r.height - pad;
  t.style.left = Math.max(8, x) + "px"; t.style.top = Math.max(8, y) + "px";
}
function updateTip(e){
  const t = $("#tip"), el = e.target.closest ? e.target.closest("[data-tip]") : null;
  if(!el){ t.style.display = "none"; return; }
  if(t.style.display !== "block" || t.dataset.src !== el.dataset.tip){ t.innerHTML = el.dataset.tip; t.dataset.src = el.dataset.tip; t.style.display = "block"; }
  placeTip(e);
}
document.addEventListener("mouseover", e => {
  updateTip(e);
  const w = e.target.closest ? e.target.closest(".donutwrap") : null;
  if(hlWrap && hlWrap !== w){ donutHover(hlWrap, null); hlWrap = null; }
  if(w){ donutHover(w, e.target.closest("[data-i]")); hlWrap = w; }
});
document.addEventListener("mousemove", updateTip);
document.addEventListener("scroll", () => { $("#tip").style.display = "none"; }, true);

const forms = {
  add(f){
    const tip = f.dataset.tur, d = new FormData(f), tutar = parseFloat(d.get("tutar"));
    if(!(tutar > 0)) return toast("Tutar 0'dan büyük olmalı.", "err");
    const tarih = d.get("tarih") || today(), kat = d.get("kat");
    S.tx.push({id:S.nextId++, tip, kat, tutar, acik:String(d.get("acik")||"").trim(), tarih});
    save();
    f.querySelector("[name=tutar]").value = ""; f.querySelector("[name=acik]").value = "";
    toast(`${tip} kaydedildi: ${kat} — ${tl(tutar)}`);
    if(tip === "Gider") budgetToast(kat, tarih);
    renderMonthSelectOnly();
  },
  edit(f){
    const t = S.tx.find(x => x.id === +f.dataset.id), d = new FormData(f), tutar = parseFloat(d.get("tutar"));
    if(!t || !(tutar > 0)) return toast("Tutar 0'dan büyük olmalı.", "err");
    Object.assign(t, {tip:d.get("tip"), kat:d.get("kat"), tutar, tarih:d.get("tarih"), acik:String(d.get("acik")||"").trim()});
    save(); $("#dlg").close(); render(); toast("Güncellendi.");
  },
  quick(f){
    const d = new FormData(f), tip = d.get("tip"), tutar = parseFloat(d.get("tutar"));
    if(!(tutar > 0)) return toast("Tutar 0'dan büyük olmalı.", "err");
    const tarih = d.get("tarih") || today(), kat = d.get("kat");
    S.tx.push({id:S.nextId++, tip, kat, tutar, acik:String(d.get("acik")||"").trim(), tarih});
    save(); $("#dlg").close(); render();
    toast(`${tip} kaydedildi: ${kat} — ${tl(tutar)}`);
    if(tip === "Gider") budgetToast(kat, tarih);
  },
  budget(f){
    const d = new FormData(f), limit = parseFloat(d.get("limit"));
    if(!(limit > 0)) return toast("Limit 0'dan büyük olmalı.", "err");
    S.budgets[d.get("kat")] = limit; save(); render();
    toast(`${d.get("kat")} için aylık limit ${tl(limit)} olarak ayarlandı.`);
  },
  addCat(f){
    const tip = f.dataset.tur, ad = String(new FormData(f).get("kat")).trim();
    if(!ad) return;
    if(S.cats[tip].some(c => c.toLowerCase() === ad.toLowerCase())) return toast("Bu kategori zaten var.", "err");
    S.cats[tip].push(ad); save(); render();
  }
};
document.addEventListener("submit", e => {
  const f = e.target.closest("form[data-form]"); if(!f) return;
  e.preventDefault(); forms[f.dataset.form](f);
});
function renderMonthSelectOnly(){ renderSide(); }

document.addEventListener("change", e => {
  const el = e.target;
  if(el.id === "ay"){ ay = el.value; selCat = null; render(); }
  else if(el.id === "presetSel"){
    if(PRESETS[el.value]){ S.theme = Object.assign({preset:el.value}, clone(PRESETS[el.value])); applyTheme(); save(); render(); }
  }
  else if(el.id === "dlgTip"){
    const tip = el.value; $("#dlgKat").innerHTML = S.cats[tip].map(c => `<option>${esc(c)}</option>`).join("");
  }
  else if(el.id === "importFile"){
    const file = el.files[0]; el.value = ""; if(!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try{
        const r = JSON.parse(rd.result);
        if(!r || !Array.isArray(r.tx)) throw new Error("geçersiz");
        if(!confirm(`Yedekte ${r.tx.length} işlem var. Mevcut veriler bununla değiştirilsin mi?`)) return;
        localStorage.setItem(KEY, JSON.stringify(r)); S = load(); save(); applyTheme(); render(); toast("Yedek geri yüklendi.");
      }catch(err){ toast("Bu dosya geçerli bir yedek değil.", "err"); }
    };
    rd.readAsText(file);
  }
});
document.addEventListener("input", e => {
  const el = e.target;
  if(el.dataset.color || el.dataset.pal !== undefined){
    if(el.dataset.color) S.theme[el.dataset.color] = el.value; else S.theme.palet[+el.dataset.pal] = el.value;
    S.theme.preset = "Özel"; const sel = $("#presetSel"); if(sel) sel.value = "Özel";
    applyTheme(); save();
  }
});

applyTheme();
render();
