"use strict";
/* ============ Sabitler ============ */
const KEY = "gelirGiderTakip_v1";
const AYLAR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"];
const RENK_KEYS = ["bg","sidebar","card","text","accent","border"];
const RENK_ETIKET = {bg:"Arka plan",sidebar:"Kenar çubuğu",card:"Kart / kutular",text:"Yazı",accent:"Vurgu",border:"Kenarlık"};
const DEF_CATS = {
  Gelir:["Maaş","Ek Gelir","Burs","Diğer"],
  Gider:["Kira","Yemek-İçme","Ulaşım","Fatura","Alışveriş","Eğlence","Sağlık","Diğer"]
};
const PRESETS = {
  "Siyah (varsayılan)":{bg:"#0e0e10",sidebar:"#151518",card:"#1c1c20",text:"#e4e4e7",accent:"#e0568f",border:"#2c2c33",
    palet:["#e0568f","#f08cb2","#b36bd6","#6b8de3","#4fb8a8","#e0b34f","#e07a56","#8a8a96"]},
  "Amoled Siyah":{bg:"#000000",sidebar:"#080808",card:"#111113",text:"#dcdce0",accent:"#e0568f",border:"#222226",
    palet:["#e0568f","#f08cb2","#b36bd6","#6b8de3","#4fb8a8","#e0b34f","#e07a56","#8a8a96"]},
  "Gece Mavisi":{bg:"#0b1020",sidebar:"#11172b",card:"#172038",text:"#e2e8f5",accent:"#5b8def",border:"#25304f",
    palet:["#5b8def","#7fb0ff","#8e7cf0","#4fb8a8","#e0b34f","#e07a56","#d46a9a","#8a93ad"]},
  "Koyu Pembe":{bg:"#1a0f16",sidebar:"#24141e",card:"#2d1a26",text:"#f3dde8",accent:"#e0568f",border:"#43283a",
    palet:["#e0568f","#f08cb2","#f6b3cd","#c93f7a","#fbd3e2","#a8325f","#d97aa3","#8f6b7e"]},
  "Açık Pembe":{bg:"#fff5f9",sidebar:"#fde4ee",card:"#ffffff",text:"#3b1f2e",accent:"#e0568f",border:"#f3c4d8",
    palet:["#e0568f","#f08cb2","#f6b3cd","#c93f7a","#fbd3e2","#a8325f","#f9c6da","#d97aa3"]}
};
const VARSAYILAN = "Siyah (varsayılan)";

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
      if(themeOk(r.theme)) s.theme = r.theme;
      s.nextId = Math.max(r.nextId || 1, ...s.tx.map(t => t.id + 1), 1);
    }
  }catch(e){}
  return s;
}
let S = load();
let page = "home";
let ay = today().slice(0,7);
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }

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

/* ============ Grafikler (saf SVG) ============ */
function donut(entries){
  const total = entries.reduce((a,e) => a + e[1], 0);
  if(!total) return '<p class="empty">Bu dönem için kayıt yok.</p>';
  let off = 25, circles = "", legend = "";
  entries.forEach(([k,v],i) => {
    const p = v/total*100, c = `var(--p${i%8})`;
    circles += `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${off}"/>`;
    off -= p;
    legend += `<li><i style="background:${c}"></i><span>${esc(k)}</span><b>%${Math.round(p)}</b><em>${tl(v)}</em></li>`;
  });
  return `<div class="donutwrap"><svg viewBox="0 0 42 42" class="donut">
    <circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--border)" stroke-width="6" opacity=".35"/>${circles}
    <text x="21" y="21" text-anchor="middle" class="dt1">${tl(total)}</text>
    <text x="21" y="25" text-anchor="middle" class="dt2">toplam</text></svg>
    <ul class="legend">${legend}</ul></div>`;
}
function bars(data){ // [[etiket, değer]]
  if(!data.length) return '<p class="empty">Henüz veri yok.</p>';
  const W = 400, H = 210, pl = 10, pb = 30, pt = 22;
  const max = Math.max(...data.map(d => d[1]), 1);
  const step = (W - pl*2) / data.length, bw = Math.min(46, step*0.62);
  let s = "";
  data.forEach(([l,v],i) => {
    const h = (H-pb-pt)*v/max, x = pl + step*i + (step-bw)/2, y = H-pb-h;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="var(--accent)"/>
      <text x="${x+bw/2}" y="${y-5}" class="bl" text-anchor="middle">${nfc.format(v)}</text>
      <text x="${x+bw/2}" y="${H-pb+15}" class="bx" text-anchor="middle">${monthLabel(l)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="barsvg"><line x1="0" y1="${H-pb}" x2="${W}" y2="${H-pb}" stroke="var(--border)"/>${s}</svg>`;
}
function barsGroup(data){ // [[etiket, gelir, gider]]
  if(!data.length) return '<p class="empty">Henüz veri yok.</p>';
  const W = 400, H = 220, pl = 10, pb = 30, pt = 22;
  const max = Math.max(...data.flatMap(d => [d[1], d[2]]), 1);
  const step = (W - pl*2) / data.length, bw = Math.min(26, step*0.36);
  let s = "";
  data.forEach(([l,g,x],i) => {
    const cx = pl + step*i + step/2;
    [[g,"var(--p4)",cx-bw-1],[x,"var(--accent)",cx+1]].forEach(([v,c,bx]) => {
      const h = (H-pb-pt)*v/max, y = H-pb-h;
      s += `<rect x="${bx}" y="${y}" width="${bw}" height="${h}" rx="3" fill="${c}"/>
        <text x="${bx+bw/2}" y="${y-4}" class="bl" text-anchor="middle" style="font-size:8px">${v ? nfc.format(v) : ""}</text>`;
    });
    s += `<text x="${cx}" y="${H-pb+15}" class="bx" text-anchor="middle">${monthLabel(l)}</text>`;
  });
  return `<div class="key"><span><i style="background:var(--p4)"></i>Gelir</span><span><i style="background:var(--accent)"></i>Gider</span></div>
    <svg viewBox="0 0 ${W} ${H}" class="barsvg"><line x1="0" y1="${H-pb}" x2="${W}" y2="${H-pb}" stroke="var(--border)"/>${s}</svg>`;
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
const metric = (ad, v, neg) => `<div class="metric${neg?" neg":""}"><small>${ad}</small><b>${tl(v)}</b></div>`;

const pages = {
  home(){
    const arr = txOf(ay), g = sum(arr,"Gelir"), x = sum(arr,"Gider"), k = g - x;
    const trend = monthsAsc().slice(-8).map(m => [m, sum(txOf(m),"Gider")]);
    return `<h1>Ana Sayfa</h1>
      <div class="cards">${metric("Toplam Gelir",g)}${metric("Toplam Gider",x)}${metric("Kalan Bütçe",k,k<0)}</div>
      ${warnings(arr)}
      <div class="grid2">
        <section class="panel"><h3>Aylık Harcama Dağılımı · ${monthLong(ay)}</h3>${donut(byCat(arr,"Gider"))}</section>
        <section class="panel"><h3>Aylık Gider Trendi</h3>${bars(trend)}</section>
      </div>`;
  },
  add(tip){
    const cats = S.cats[tip];
    return `<h1>${tip} Ekle</h1>
      <section class="panel"><form class="f" data-form="add" data-tip="${tip}">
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
        ${rows.length ? rows.map(r => `<div class="bud"><div class="top"><span><b>${esc(r.kat)}</b> — ${tl(r.harcanan)} / ${tl(r.limit)}</span>
          <button class="btn ghost sm" data-act="rmBudget" data-kat="${esc(r.kat)}">Limiti kaldır</button></div>
          <div class="bar${r.oran>=1?" over":""}"><span style="width:${Math.min(r.oran,1)*100}%"></span></div></div>`).join("")
                      : '<p class="empty">Henüz limit belirlemedin.</p>'}
      </section>${warnings(arr)}`;
  },
  raporlar(){
    const arr = txOf(ay);
    const ms = monthsAsc();
    const grp = ms.slice(-8).map(m => [m, sum(txOf(m),"Gelir"), sum(txOf(m),"Gider")]);
    const tbl = [...ms].reverse().map(m => { const g = sum(txOf(m),"Gelir"), x = sum(txOf(m),"Gider");
      return `<tr><td>${monthLong(m)}</td><td class="num">${tl(g)}</td><td class="num">${tl(x)}</td><td class="num">${tl(g-x)}</td></tr>`; }).join("");
    return `<h1>Raporlar</h1>
      <div class="grid2">
        <section class="panel"><h3>${monthLong(ay)} Gider Dağılımı</h3>${donut(byCat(arr,"Gider"))}</section>
        <section class="panel"><h3>${monthLong(ay)} Gelir Dağılımı</h3>${donut(byCat(arr,"Gelir"))}</section>
      </div>
      <section class="panel"><h3>Aylık Gelir / Gider</h3>${barsGroup(grp)}</section>
      <section class="panel"><h3>Aylık Özet</h3>${ms.length ? `<div class="tablewrap"><table><thead><tr><th>Ay</th><th class="num">Gelir</th><th class="num">Gider</th><th class="num">Net</th></tr></thead><tbody>${tbl}</tbody></table></div>` : '<p class="empty">Rapor için önce işlem ekle.</p>'}
        <div class="row" style="margin-top:16px"><button class="btn" data-act="csv">Tüm işlemleri CSV indir</button></div></section>`;
  },
  ayarlar(){
    const t = S.theme;
    const catBlock = tip => `<h4>${tip} kategorileri</h4>
      <div class="chips">${S.cats[tip].map(c => `<span class="chip">${esc(c)}<button title="Kaldır" data-act="rmCat" data-tip="${tip}" data-kat="${esc(c)}">×</button></span>`).join("")}</div>
      <form class="row" data-form="addCat" data-tip="${tip}"><input type="text" name="kat" placeholder="Yeni kategori" maxlength="30" required style="max-width:240px"><button class="btn sm" type="submit">Ekle</button></form>`;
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
        <p style="color:var(--muted);margin-top:0">Veriler bu tarayıcıda saklanır. Tarayıcı verilerini temizlersen silinir, o yüzden ara sıra yedek al.</p>
        <div class="row"><button class="btn" data-act="exportJson">Yedek indir (.json)</button>
          <button class="btn ghost" data-act="importJson">Yedekten geri yükle</button>
          <button class="btn ghost" data-act="wipe" style="margin-left:auto">Tüm verileri sil</button></div></section>`;
  }
};
const NAV = [["home","🏠","Ana Sayfa"],["gelir","➕","Gelir Ekle"],["gider","➖","Gider Ekle"],
             ["islemler","📋","İşlemler"],["butce","🎯","Bütçe Limitleri"],["raporlar","📊","Raporlar"],["ayarlar","⚙️","Ayarlar"]];

function render(){
  $("#nav").innerHTML = NAV.map(([id,ic,ad]) => `<button class="nav${id===page?" on":""}" data-act="go" data-page="${id}"><span>${ic}</span>${ad}</button>`).join("");
  $("#ay").innerHTML = monthList().map(m => `<option value="${m}"${m===ay?" selected":""}>${m}</option>`).join("");
  $("#main").innerHTML = pages[page]();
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
  go(b){ page = b.dataset.page; render(); window.scrollTo(0,0); },
  edit(b){ openEdit(+b.dataset.id); },
  del(b){
    const t = S.tx.find(x => x.id === +b.dataset.id); if(!t) return;
    if(!confirm(`${fmtDate(t.tarih)} · ${t.kat} · ${tl(t.tutar)} silinsin mi?`)) return;
    S.tx = S.tx.filter(x => x.id !== t.id); save(); render(); toast("Silindi.");
  },
  closeDlg(){ $("#dlg").close(); },
  rmBudget(b){ delete S.budgets[b.dataset.kat]; save(); render(); },
  rmCat(b){
    const l = S.cats[b.dataset.tip];
    if(l.length <= 1) return toast("En az bir kategori kalmalı.", "err");
    S.cats[b.dataset.tip] = l.filter(c => c !== b.dataset.kat); save(); render();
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

const forms = {
  add(f){
    const tip = f.dataset.tip, d = new FormData(f), tutar = parseFloat(d.get("tutar"));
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
  budget(f){
    const d = new FormData(f), limit = parseFloat(d.get("limit"));
    if(!(limit > 0)) return toast("Limit 0'dan büyük olmalı.", "err");
    S.budgets[d.get("kat")] = limit; save(); render();
    toast(`${d.get("kat")} için aylık limit ${tl(limit)} olarak ayarlandı.`);
  },
  addCat(f){
    const tip = f.dataset.tip, ad = String(new FormData(f).get("kat")).trim();
    if(!ad) return;
    if(S.cats[tip].some(c => c.toLowerCase() === ad.toLowerCase())) return toast("Bu kategori zaten var.", "err");
    S.cats[tip].push(ad); save(); render();
  }
};
document.addEventListener("submit", e => {
  const f = e.target.closest("form[data-form]"); if(!f) return;
  e.preventDefault(); forms[f.dataset.form](f);
});
function renderMonthSelectOnly(){
  $("#ay").innerHTML = monthList().map(m => `<option value="${m}"${m===ay?" selected":""}>${m}</option>`).join("");
}

document.addEventListener("change", e => {
  const el = e.target;
  if(el.id === "ay"){ ay = el.value; render(); }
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
        localStorage.setItem(KEY, JSON.stringify(r)); S = load(); applyTheme(); render(); toast("Yedek geri yüklendi.");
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
