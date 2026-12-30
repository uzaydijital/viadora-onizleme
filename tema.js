(() => {
'use strict';
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const para = n => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: n % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(n / 100) + ' TL';
const sade = s => (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const eslesir = (metin, sorgu) => sorgu.split(/\s+/).filter(Boolean).every(k => metin.includes(k));
const bekle = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const bildir = m => { const b = $('#bildirim'); b.innerHTML = ''; const p = document.createElement('p'); p.className = 'bild'; p.textContent = m; b.append(p); clearTimeout(bildir.t); bildir.t = setTimeout(() => p.remove(), 4500); };
const htmlden = (metin, sec) => new DOMParser().parseFromString(metin, 'text/html').querySelector(sec);

/* ---- pencereler ---- */
const ac = id => { const d = document.getElementById(id); if (d && !d.open) { $$('dialog[open]').forEach(x => x.close()); d.showModal(); } return d; };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ac]');
  if (a) { e.preventDefault(); ac(a.dataset.ac); return; }
  if (e.target.closest('[data-kapat]')) { e.target.closest('dialog').close(); return; }
  if (e.target.tagName === 'DIALOG') e.target.close();
  $$('[data-acilir][open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('[data-acilir][open]').forEach(d => { d.open = false; $('summary', d).focus(); }); });

/* ---- sepet ---- */
const sayac = n => $$('[data-sayac]').forEach(s => { s.textContent = n; s.hidden = !n; });
const cekmeceYaz = html => { const yeni = htmlden(html, '[data-sepet-ic]'), eski = $('[data-sepet-ic]'); if (yeni && eski) { eski.replaceWith(yeni); sayac(+yeni.dataset.adetToplam); } };
const sayfaYenile = async () => { const s = $('[data-sepet-sayfa]'); if (!s) return; const r = await fetch(`${location.pathname}?section_id=${s.dataset.bolum}`); if (r.ok) { const y = htmlden(await r.text(), '[data-sepet-sayfa]'); if (y) s.replaceWith(y); } };
const iste = async (yol, veri) => {
  const r = await fetch(yol, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...veri, sections: 'sepet-cekmece', sections_url: '/' }) });
  const j = await r.json(); if (!r.ok) throw new Error(j.description || j.message || 'Bir sorun oluştu'); return j;
};
const ekle = async (items, dugme) => {
  dugme?.classList.add('yuk'); dugme?.setAttribute('aria-busy', 'true');
  try { const j = await iste('/viadora-onizleme/cart/add.js', { items }); if (j.sections) cekmeceYaz(j.sections['sepet-cekmece']); await sayfaYenile(); ac('sepet-cekmece'); return true; }
  catch (h) { bildir(h.message === 'Failed to fetch' ? 'Bağlantı kurulamadı, tekrar dene.' : h.message); return false; }
  finally { dugme?.classList.remove('yuk'); dugme?.removeAttribute('aria-busy'); }
};
const degistir = async (id, quantity) => {
  const g = $$('[data-sepet-govde]'); g.forEach(x => { x.style.opacity = '.5'; x.style.pointerEvents = 'none'; });
  try { const j = await iste('/viadora-onizleme/cart/change.js', { id, quantity }); if (j.sections) cekmeceYaz(j.sections['sepet-cekmece']); await sayfaYenile(); }
  catch (h) { bildir(h.message); await sayfaYenile(); }
  finally { $$('[data-sepet-govde]').forEach(x => { x.style.opacity = ''; x.style.pointerEvents = ''; }); }
};
document.addEventListener('click', e => {
  const u = e.target.closest('[data-uadet]'); if (u) { const i = $('input', u.parentElement); i.value = Math.max(1, (+i.value || 1) + +u.dataset.uadet); return; }
  const b = e.target.closest('[data-adet]');
  if (b) { const i = $('input', b.parentElement); degistir(i.dataset.satir, Math.max(0, +i.value + +b.dataset.adet)); return; }
  const c = e.target.closest('[data-capraz]'); if (c) { e.preventDefault(); ekle([{ id: +c.dataset.capraz, quantity: 1 }], c); return; }
  const s = e.target.closest('[data-sil]'); if (s) { e.preventDefault(); degistir(s.dataset.sil, 0); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-satir]')) degistir(e.target.dataset.satir, Math.max(0, parseInt(e.target.value, 10) || 0));
  if (e.target.matches('[data-not]')) fetch('/viadora-onizleme/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note: e.target.value }) });
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-sepet-form]'); if (!f) return; e.preventDefault();
  ekle([{ id: +f.elements.id.value, quantity: Math.max(1, +f.elements.quantity?.value || 1) }], e.submitter || $('[type=submit]', f));
});

/* ---- arama onerileri ---- */
$$('[data-oneri]').forEach(f => {
  const g = $('[type=search]', f), son = $('[data-oneri-son]', f); let no = 0;
  const calis = async () => {
    const q = g.value.trim(), ben = ++no;
    if (q.length < 2) { son.innerHTML = ''; if (son.classList.contains('bul__son')) son.hidden = true; return; }
    const p = new URLSearchParams({ q, 'resources[type]': 'product', 'resources[limit]': '6', 'resources[options][unavailable_products]': 'last', 'resources[options][fields]': 'title,product_type,variants.title,variants.sku,vendor,tag', section_id: 'arama-onerileri' });
    try { const r = await fetch('/viadora-onizleme/search/suggest?' + p); const t = await r.text(); if (ben !== no || !r.ok) return; const y = htmlden(t, '.oner'); son.replaceChildren(...(y ? [y] : [])); son.hidden = !y; } catch { /* form yine de calisir */ }
  };
  g.addEventListener('input', bekle(calis, 220)); g.addEventListener('focus', () => { if (son.children.length) son.hidden = false; });
  $$('[data-ornek]', f).forEach(b => b.addEventListener('click', () => { g.value = b.textContent; g.focus(); calis(); }));
  if (son.classList.contains('bul__son')) { document.addEventListener('click', e => { if (!f.contains(e.target)) son.hidden = true; }); f.addEventListener('keydown', e => { if (e.key === 'Escape') son.hidden = true; }); f.addEventListener('focusout', e => { if (e.relatedTarget && !f.contains(e.relatedTarget)) son.hidden = true; }); }
});

/* ---- slider ---- */
const sliderKur = k => {
  if (k._hazir) return; k._hazir = true;
  const yol = $('[data-sld-yol]', k), n = $$('[data-slayt]', k).length, sure = +k.dataset.sure * 1000, az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (n < 2) return; let su = 0, hedef = 0, zaman, durdu = !sure || az, uzerinde = false;
  const git = i => { su = (i + n) % n; hedef = Date.now() + 1500; yol.scrollTo({ left: yol.clientWidth * su, behavior: az ? 'auto' : 'smooth' }); };
  const kur = () => { clearInterval(zaman); if (!durdu && !uzerinde && !document.hidden) zaman = setInterval(() => k.isConnected ? git(su + 1) : clearInterval(zaman), sure); };
  const oku = bekle(() => { if (Date.now() < hedef) return oku(); su = Math.round(yol.scrollLeft / yol.clientWidth); }, 120);
  yol.addEventListener('scroll', oku); yol.addEventListener('pointerdown', () => { hedef = 0; }); yol.addEventListener('touchstart', () => { hedef = 0; }, { passive: true });
  k.addEventListener('click', e => { const o = e.target.closest('[data-sld]'); if (o) { git(su + +o.dataset.sld); kur(); } });
  k.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { uzerinde = true; kur(); } }); k.addEventListener('pointerleave', () => { uzerinde = false; kur(); });
  yol.addEventListener('touchstart', () => { uzerinde = true; kur(); }, { passive: true }); yol.addEventListener('touchend', () => { uzerinde = false; kur(); });
  k.addEventListener('focusin', () => { uzerinde = true; kur(); }); k.addEventListener('focusout', () => { uzerinde = false; kur(); });
  document.addEventListener('visibilitychange', kur); addEventListener('resize', bekle(() => yol.scrollTo({ left: yol.clientWidth * su }), 150));
  k.addEventListener('shopify:block:select', e => { durdu = true; git($$('[data-slayt]', k).indexOf(e.target)); kur(); });
  kur();
};
$$('[data-slider]').forEach(sliderKur);
document.addEventListener('shopify:section:load', e => $$('[data-slider]', e.target).forEach(sliderKur));

/* ---- galeri ---- */
$$('[data-galeri]').forEach(g => {
  const s = $('[data-kareler]', g), k = $$('[data-kare]', g);
  k.forEach((b, i) => b.addEventListener('click', () => s.scrollTo({ left: s.clientWidth * i, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  s.addEventListener('scroll', bekle(() => { const n = Math.round(s.scrollLeft / s.clientWidth); k.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }, 60));
});

const yapis = $('[data-yapis]'), ana = $('[data-ana-ekle]');
if (yapis && ana) { new IntersectionObserver(([x]) => yapis.classList.toggle('gor', !x.isIntersecting), { rootMargin: '0px 0px 100000px 0px' }).observe(ana); $('[data-yapis-ekle]').addEventListener('click', () => ana.click()); }

/* ---- oneriler ---- */
$$('[data-oneriler]').forEach(k => { if (k.children.length) return; new IntersectionObserver(async ([x], g) => { if (!x.isIntersecting) return; g.disconnect(); try { const r = await fetch(k.dataset.url); if (r.ok) { const y = htmlden(await r.text(), '[data-oneriler]'); if (y) k.innerHTML = y.innerHTML; } } catch { /* bolum gizli kalir */ } }, { rootMargin: '500px' }).observe(k); });

/* ---- koleksiyon filtreleri ---- */
if ($('[data-koleksiyon]')) {
  const kok = () => $('[data-koleksiyon]'); let no = 0;
  const kapat = () => { $('.suzgec.acik')?.classList.remove('acik'); document.body.style.overflow = ''; $('[data-suz-ac]')?.focus(); };
  const git = async (url, yaz = true) => {
    const k = kok(), ben = ++no, acik = $('.suzgec')?.classList.contains('acik'), kay = $('.suz')?.scrollTop, etk = document.activeElement, odak = etk?.name ? [etk.name, etk.value, etk.type] : null;
    const det = $$('.suz details').map(d => [$('summary', d).textContent.trim(), d.open]);
    $('.kol__ur')?.classList.add('yuk'); const u = new URL(url, location.origin); if (yaz) history.pushState({}, '', u);
    u.searchParams.set('section_id', k.dataset.bolum);
    try {
      const r = await fetch(u); if (!r.ok) throw 0; const y = htmlden(await r.text(), '[data-koleksiyon]'); if (ben !== no || !y) return;
      k.replaceWith(y); if (acik) $('.suzgec').classList.add('acik');
      $$('.suz details').forEach(d => { const e = det.find(x => x[0] === $('summary', d).textContent.trim()); if (e) d.open = e[1]; }); if ($('.suz')) $('.suz').scrollTop = kay || 0;
      if (odak) $$('.suzgec input').find(i => i.name === odak[0] && (odak[2] !== 'checkbox' || i.value === odak[1]))?.focus({ preventScroll: true });
    } catch { location.href = url; }
  };
  const formdan = () => { const f = $('[data-suzgec]'), p = new URLSearchParams(); for (const [a, b] of new FormData(f)) if (b !== '' && !(a === 'sort_by' && b === 'manual')) p.append(a, b); const s = p.toString(); return f.getAttribute('action') + (s ? '?' + s : ''); };
  document.addEventListener('change', e => { if (e.target.matches('[data-sirala]')) { $('[data-sira-gizli]').value = e.target.value; git(formdan()); } else if (e.target.closest('[data-suzgec]')) git(formdan()); });
  document.addEventListener('submit', e => { if (e.target.matches('[data-suzgec]')) { e.preventDefault(); git(formdan()); } });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-suz-ac]')) { $('.suzgec').classList.add('acik'); document.body.style.overflow = 'hidden'; $('.suzgec [data-suz-kapat]').focus(); }
    if (e.target.closest('[data-suz-kapat]')) kapat();
    const l = e.target.closest('[data-suz-link]'); if (l) { e.preventDefault(); git(l.getAttribute('href')); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.suzgec.acik')) kapat(); });
  addEventListener('popstate', () => git(location.href, false));
}

/* ---- daha fazla urun ---- */
document.addEventListener('click', async e => {
  const d = e.target.closest('[data-daha]'); if (!d) return; e.preventDefault(); if (d.classList.contains('yuk')) return; d.classList.add('yuk');
  try { const u = new URL(d.href), k = d.closest('[data-koleksiyon]'); u.searchParams.set('section_id', k.dataset.bolum); const r = await fetch(u); if (!r.ok) throw 0; const y = htmlden(await r.text(), '[data-koleksiyon]'), li = $$('[data-izgara]>li', y), ilk = li[0]; $('[data-izgara]', k).append(...li); $('[data-devam]', k).replaceWith($('[data-devam]', y)); $('a', ilk)?.focus({ preventScroll: true }); } catch { location.href = d.href; }
});

/* ---- urun seridi oklari ---- */
const okKur = u => {
  const b = u.previousElementSibling; if (u._ok || !b?.matches('.bas')) return; u._ok = true;
  const k = document.createElement('div'); k.className = 'oklar'; const bag = $('.bag', b); if (bag) k.append(bag);
  const yap = (ad, y, d) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'ikd'; x.setAttribute('aria-label', ad); x.innerHTML = `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; x.onclick = () => u.scrollBy({ left: y * u.clientWidth * .75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); k.append(x); return x; };
  const g = yap('Önceki ' + (u.dataset.seritAd || 'ürünler'), -1, 'M15 6l-6 6 6 6'), i = yap('Sonraki ' + (u.dataset.seritAd || 'ürünler'), 1, 'M9 6l6 6-6 6'); b.append(k);
  const bak = () => { const s = u.scrollWidth - u.clientWidth > 8; g.hidden = i.hidden = !s; g.disabled = u.scrollLeft < 8; i.disabled = u.scrollLeft + u.clientWidth > u.scrollWidth - 8; };
  u.addEventListener('scroll', bekle(bak, 80)); new ResizeObserver(bak).observe(u); bak();
};
$$('.serit').forEach(okKur); new MutationObserver(bekle(() => $$('.serit').forEach(okKur), 80)).observe($('#icerik'), { childList: true, subtree: true });

/* ---- duyuru ---- */
$$('[data-duyuru]').forEach(k => {
  const y = $$('[data-duy]', k); if (y.length < 2) return; let n = 0, dur = false;
  const git = i => { y[n].classList.remove('su'); n = (i + y.length) % y.length; y[n].classList.add('su'); };
  k.addEventListener('click', e => { const b = e.target.closest('[data-duy-git]'); if (b) { git(n + +b.dataset.duyGit); dur = true; } });
  k.addEventListener('pointerenter', () => { dur = true; }); k.addEventListener('pointerleave', () => { dur = false; });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!dur && !document.hidden) git(n + 1); }, +k.dataset.sure * 1000);
});

/* ---- ucuncu taraf bolumlerden sepete eklenince sayaci guncelle ---- */
const asilFetch = window.fetch; window.fetch = function (...a) {
  const s = asilFetch.apply(this, a), u = String(a[0]?.url || a[0]);
  if (/\/cart\/add/.test(u) && !(typeof a[1]?.body === 'string' && a[1].body.includes('"sections"'))) s.then(r => { if (r.ok) asilFetch('/?section_id=sepet-cekmece').then(x => x.text()).then(cekmeceYaz).catch(() => {}); }).catch(() => {});
  return s;
};

/* ---- indirim kodu ---- */
const kuponla = async k => {
  const g = $('[data-kupon]', k.closest('.kupon')), kod = g.value.trim(); if (!kod) { g.focus(); return; }
  k.classList.add('yuk');
  try {
    const r = await fetch('/viadora-onizleme/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ discount: kod, sections: 'sepet-cekmece', sections_url: '/' }) }), j = await r.json();
    const d = (j.discount_codes || []).find(x => x.code.toLowerCase() === kod.toLowerCase());
    if (!r.ok || !d || !d.applicable) { bildir('Bu kod sepetindeki ürünlerde geçerli değil.'); return; }
    if (j.sections) cekmeceYaz(j.sections['sepet-cekmece']); await sayfaYenile(); bildir('İndirim kodun uygulandı.');
  } catch { bildir('Kod uygulanamadı, tekrar dene.'); } finally { k.classList.remove('yuk'); }
};
document.addEventListener('click', e => { const k = e.target.closest('[data-kupon-uygula]'); if (k) kuponla(k); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-kupon]')) { e.preventDefault(); kuponla($('[data-kupon-uygula]', e.target.closest('.kupon'))); } });

/* ---- favoriler ve son bakilanlar (yalniz bu tarayicida saklanir) ---- */
const sakla = { oku: k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, yaz: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kapali olabilir */ } } };
const favIsaret = () => { const f = sakla.oku('viadora-fav'); $$('[data-fav]').forEach(b => b.setAttribute('aria-pressed', f.some(x => x.h === b.dataset.fav))); $$('[data-fav-sayac]').forEach(s => { s.textContent = f.length; s.hidden = !f.length; }); };
const favCiz = () => {
  const k = $('[data-fav-liste]'), f = sakla.oku('viadora-fav'); if (!k) return; k.replaceChildren();
  if (!f.length) { k.innerHTML = '<div class="bos"><p class="b3">Henüz favorin yok</p><p class="soluk">Beğendiğin parfümdeki kalbe dokun, burada seni beklesin.</p><a class="dugme" href="/viadora-onizleme/collections/tum-urunler">Parfümlere bak</a></div>'; return; }
  const u = document.createElement('ul'); u.className = 'favl';
  f.forEach(x => { const l = document.createElement('li'), g = document.createElement('span'), p = document.createElement('p'), a = document.createElement('a'), s = document.createElement('button'); g.className = 'satir__g'; if (x.g) { const i = new Image(); i.src = x.g; i.alt = ''; g.append(i); } a.href = '/viadora-onizleme/products/' + encodeURIComponent(x.h); a.textContent = x.t; p.append(a); if (x.i) { const y = document.createElement('span'); y.className = 'soluk kucuk'; y.style.display = 'block'; y.textContent = 'İlham: ' + x.i; p.append(y); } s.type = 'button'; s.className = 'ikd'; s.setAttribute('aria-label', x.t + ' favorilerden çıkar'); s.innerHTML = '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>'; s.onclick = () => { sakla.yaz('viadora-fav', sakla.oku('viadora-fav').filter(y => y.h !== x.h)); favIsaret(); favCiz(); }; l.append(g, p, s); u.append(l); });
  k.append(u);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]'); if (b) { e.preventDefault(); let f = sakla.oku('viadora-fav'); const v = f.some(x => x.h === b.dataset.fav); f = v ? f.filter(x => x.h !== b.dataset.fav) : [{ h: b.dataset.fav, t: b.dataset.t, i: b.dataset.i, g: b.dataset.g }, ...f].slice(0, 60); sakla.yaz('viadora-fav', f); favIsaret(); bildir(v ? 'Favorilerinden çıkarıldı.' : 'Favorilerine eklendi.'); }
  if (e.target.closest('[data-ac="favoriler"]')) favCiz();
}, true);
favIsaret(); new MutationObserver(bekle(l => { if (l.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && (n.matches('[data-fav]') || n.querySelector('[data-fav]'))))) favIsaret(); }, 60)).observe($('#icerik'), { childList: true, subtree: true });
const son = $('[data-son]');
if (son) {
  const su = son.dataset.son, l = sakla.oku('viadora-son'); if (su) sakla.yaz('viadora-son', [su, ...l.filter(x => x !== su)].slice(0, 9));
  const g = l.filter(x => x !== su).slice(0, 8);
  if (g.length) new IntersectionObserver(async ([x], o) => { if (!x.isIntersecting) return; o.disconnect(); const h = await Promise.all(g.map(a => fetch(`/viadora-onizleme/products/${encodeURIComponent(a)}?section_id=kart-tek`).then(r => r.ok ? r.text() : '').catch(() => ''))); const u = $('ul', son); h.forEach(t => { const k = t && htmlden(t, '.kart'); if (k) { const li = document.createElement('li'); li.append(k); u.append(li); } }); if (u.children.length) { son.classList.remove('bekliyor'); $('.kap', son).hidden = false; } }, { rootMargin: '600px' }).observe(son);
}

/* ---- kargo sayaci (Istanbul saati) ---- */
$$('[data-kargo]').forEach(k => {
  const v = k.dataset, sa = s => (s || '').split(':').map(Number), tatil = (v.tatil || '').split(',').map(s => s.trim());
  const simdi = () => { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; }); return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second); };
  const ah = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const acik = d => !tatil.includes(ah(d)) && d.getDay() !== 0 && (d.getDay() !== 6 || !!v.cumartesi);
  const ileri = (d, n, f) => { const y = new Date(d.getFullYear(), d.getMonth(), d.getDate()); for (let i = 0; n > 0 && i < 30; i++) { y.setDate(y.getDate() + 1); if (f(y)) n--; } return y; };
  const gun = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), gunad = d => d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  const ciz = () => {
    const n = simdi(), [h, m] = sa(n.getDay() === 6 ? v.cumartesi : v.hafta), kesim = new Date(n.getFullYear(), n.getMonth(), n.getDate(), h || 0, m || 0); let cik = n, b, y;
    if (acik(n) && n < kesim) { const dk = Math.ceil((kesim - n) / 60000); b = 'Bugün kargoda'; y = `${dk >= 60 ? Math.floor(dk / 60) + ' sa ' : ''}${dk % 60} dk içinde sipariş verirsen bugün gönderilir.`; }
    else { cik = ileri(n, 1, acik); b = gunad(cik); y = 'günü kargoya verilir.'; }
    const is = d => d.getDay() !== 0, a = ileri(cik, +v.min, is), z = ileri(cik, +v.max, is);
    $('b', k).textContent = b; $('[data-kargo-y]', k).textContent = ' ' + y; $('[data-kargo-t]', k).textContent = 'Tahmini teslimat: ' + (+a === +z ? gun(a) : gun(a) + ' – ' + gun(z));
  };
  ciz(); setInterval(ciz, 20000);
});

/* ---- cok al az ode hesabi ---- */
$$('[data-kmp]').forEach(k => {
  const f = +k.dataset.kmp, b = $$('[data-kmp-n]', k);
  const sec = n => { b.forEach((x, i) => { x.classList.toggle('d', i < n); x.setAttribute('aria-pressed', i + 1 === n); }); const ham = f * n, top = n === 3 ? f * 2 : n === 2 ? f * 1.5 : f; $('[data-kmp-t]', k).textContent = para(top); $('[data-kmp-e]', k).textContent = n > 1 ? para(ham - top) + ' kazanç' : 'İkinciyi ekle, indirim başlasın'; $('[data-kmp-o]', k).textContent = n > 1 ? 'Şişe başı ' + para(Math.round(top / n)) : '1 parfüm'; };
  b.forEach((x, i) => x.addEventListener('click', () => sec(i + 1)));
});

/* ---- SSS sayfasi: baslik + metin ciftlerini acilir yapar ---- */
$$('[data-sss]').forEach(m => {
  const h = $$('h3', m); if (h.length < 3) return; let kap = null;
  h.forEach(x => { const d = document.createElement('details'), s = document.createElement('summary'), i = document.createElement('div'); i.className = 'akor__i'; s.textContent = x.textContent.replace(/^\s*\d+\.\s*/, ''); s.insertAdjacentHTML('beforeend', '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'); if (!kap) { kap = document.createElement('div'); kap.className = 'akor'; x.before(kap); } let y = x.nextElementSibling; while (y && !/^H[1-3]$/.test(y.tagName)) { const z = y.nextElementSibling; i.append(y); y = z; } d.append(s, i); x.remove(); kap.append(d); });
});
/* WhatsApp dugmesi: danisman dugmesiyle birlikte, koku arama kutusunun ustune gelince mobilde cekilir */
addEventListener('scroll', () => document.body.classList.toggle('kaydi', scrollY > 260), { passive: true });
const wab = $('.wab'), bulS = $('.bul__s');
if (wab && bulS && 'IntersectionObserver' in window) new IntersectionObserver(e => $$('.wab,.danb').forEach(x => x.classList.toggle('cekil', e[0].isIntersecting)), { rootMargin: '-75% 0px 0px 0px' }).observe(bulS);

/* ---- arama kutusunda yazilip silinen adlar ---- */
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-yazan]').forEach(g => {
  const l = g.dataset.yazan.split(',').map(x => x.trim()).filter(Boolean), ilk = g.placeholder; if (!l.length || azHareket) return;
  let i = 0, n = 0, sil = false;
  const adim = () => {
    if (document.activeElement === g || g.value || document.hidden) { if (document.activeElement === g) g.placeholder = ilk; n = 0; sil = false; return setTimeout(adim, 500); }
    n += sil ? -1 : 1; g.placeholder = l[i].slice(0, n) + '|';
    let ms = sil ? 38 : 85;
    if (!sil && n >= l[i].length) { sil = true; ms = 1500; } else if (sil && n <= 0) { sil = false; i = (i + 1) % l.length; ms = 350; }
    setTimeout(adim, ms);
  };
  adim();
});
$$('[data-gruplar]').forEach(k => {
  const g = [...k.children]; if (g.length < 2) return; let n = 0, dur = false;
  k.addEventListener('pointerenter', e => { dur = e.pointerType === 'mouse'; }); k.addEventListener('pointerleave', () => { dur = false; });
  setInterval(() => { if (dur || document.hidden || k.contains(document.activeElement)) return; g[n].classList.remove('su'); n = (n + 1) % g.length; g[n].classList.add('su'); }, 3000);
});

/* ---- koku danismani: kod ve urun bilgisi yalniz acilinca yuklenir ---- */
window.Viadora = { $, $$, para, sade, bildir, ekle, htmlden, bekle, sakla };
const dan = $('#danisman');
if (dan) {
  const yukle = src => new Promise((t, h) => { const x = document.createElement('script'); x.src = src; x.onload = t; x.onerror = h; document.head.append(x); });
  let hazir; const dugme = $('[data-danisman-ac].danb');
  const acDan = async soru => {
    $$('dialog[open]').forEach(d => d.close()); dan.hidden = false; dugme?.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('dan-acik');
    try { await (hazir ||= (async () => { if (!window.Koku) await yukle(dan.dataset.motor); await yukle(dan.dataset.beyin); })()); window.Danisman.ac(soru); }
    catch { hazir = null; $('[data-danisman-akis]', dan).textContent = 'Danışman şu an açılamadı. İnternet bağlantını kontrol edip tekrar dene.'; }
    if (matchMedia('(hover:hover)').matches) $('#danisman-g').focus();
  };
  const kapaDan = () => { dan.hidden = true; dugme?.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('dan-acik'); try { sessionStorage.removeItem('viadora-dan-acik'); } catch { /* kapali */ } dugme?.focus(); };
  document.addEventListener('click', e => { const a = e.target.closest('[data-danisman-ac]'); if (a) { e.preventDefault(); if (a === dugme && !dan.hidden) kapaDan(); else acDan(a.dataset.soru); } if (e.target.closest('[data-danisman-kapat]')) kapaDan(); });
  dan.addEventListener('keydown', e => { if (e.key === 'Escape') kapaDan(); });
}

/* ---- instagram videolari ---- */
{
  const kapat = d => { $('[data-ugc-alan]', d).replaceChildren(); };
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-ugc]');
    if (k) {
      const d = $('[data-ugc-pencere]', k.closest('.shopify-section')), a = $('[data-ugc-alan]', d), kod = k.dataset.ugc, git = $('[data-ugc-git]', d);
      let v;
      if (k.dataset.ugcVideo) { v = document.createElement('video'); Object.assign(v, { src: k.dataset.ugcVideo, controls: true, autoplay: true, playsInline: true }); }
      else { v = document.createElement('iframe'); v.src = `https://www.instagram.com/reel/${encodeURIComponent(kod)}/embed/`; v.title = k.getAttribute('aria-label'); v.allow = 'autoplay; encrypted-media; fullscreen'; }
      a.replaceChildren(v); const u = k.parentElement.querySelector('.ugc__u'); git.closest('p').hidden = !u; if (u) { git.href = u.href; git.textContent = $('b', u).textContent + ' · İncele'; }
      if (!d._k) { d._k = true; d.addEventListener('close', () => kapat(d)); }
      d.showModal(); return;
    }
    const p = e.target.closest('[data-ugc-pencere]'); if (p && (e.target === p || e.target.closest('[data-ugc-kapat]'))) p.close();
  });
}
})();
