/* Koku danışmanı. Hazır kurallarla çalışır; mesajlar tarayıcıdan dışarı çıkmaz. */
(() => {
'use strict';
const { $, $$, para, sade, bildir, ekle, htmlden } = window.Viadora, K = window.Koku;
const kok = $('#danisman'), akis = $('[data-danisman-akis]', kok), form = $('[data-danisman-form]', kok), girdi = $('input', form), BILGI = JSON.parse($('[data-danisman-bilgi]', kok).textContent);
const ANAHTAR = 'viadora-dan', bosP = () => ({ iste: {}, isteme: {}, nota: {}, notasiz: {} });
let urunler, durum = { log: [], p: bosP(), gos: [], son: null, benzer: null, bekle: null };
const kaydet = () => { try { sessionStorage.setItem(ANAHTAR, JSON.stringify({ ...durum, log: durum.log.slice(-30) })); } catch { /* kapali olabilir */ } };
const el = (e, s, t) => { const x = document.createElement(e); if (s) x.className = s; if (t != null) x.textContent = t; return x; };
const wa = t => `https://wa.me/${kok.dataset.wa}?text=${encodeURIComponent(t)}`;

/* ---- urun bilgisi ---- */
let istek;
const duz = t => { const x = document.createElement('textarea'); x.innerHTML = t; return x.value.trim(); };
const veriAl = () => istek ||= (async () => {
  const al = async n => { const r = await fetch(`${kok.dataset.veri}?section_id=danisman-veri&page=${n}`); if (!r.ok) throw 0; return htmlden(await r.text(), '[data-danisman-veri]'); };
  const ilk = await al(1), l = JSON.parse(ilk.textContent); for (let i = 2; i <= +ilk.dataset.sayfa; i++) l.push(...JSON.parse((await al(i)).textContent));
  return urunler = l.map((p, x) => K.hazirla({ ...p, a: duz(p.a), i: duz(p.i), d: duz(p.d), n: p.n.map(duz), x }));
})().catch(h => { istek = null; throw h; });
const bul = id => urunler.find(p => p.id === id);

/* ---- cizim ---- */
const kart = (id, es, sette) => {
  const p = bul(id); if (!p) return null; const k = el('li', 'dk'), a = el('a', 'dk__a'); a.href = p.u;
  const g = el('span', 'dk__g'); if (p.g) { const i = new Image(); i.src = p.g; i.alt = ''; i.loading = 'lazy'; g.append(i); }
  const m = el('span', 'dk__m'); m.append(el('b', '', p.a)); if (p.i) m.append(el('small', '', 'İlham: ' + p.i.replace(/\s+/g, ' '))); m.append(el('span', 'dk__f', sette ? `${p.c} · 5 ml` : `${p.c} · ${para(p.p)}`));
  if (es?.length) m.append(el('small', 'dk__e', 'Uyan: ' + es.slice(0, 4).join(', '))); a.append(g, m); k.append(a);
  if (sette) return k;
  const d = el('div', 'dk__d'), kit = window.ViadoraKit;
  if (kit && kit.var(p.id)) { const b = el('button', 'dugme', 'Sete ekle'); b.type = 'button'; b.onclick = () => { if (kit.ekle(p.id)) { b.textContent = 'Sete eklendi'; setTimeout(() => { b.textContent = 'Sete ekle'; }, 1800); } }; d.append(b); }
  else if (!p.s) { const b = el('a', 'dugme dugme--sade', 'Gelince haber ver'); b.href = wa(`Merhaba, ${p.t} stoğa girince haber verir misiniz?`); b.target = '_blank'; b.rel = 'noopener'; d.append(b); }
  else if (p.cv < 2) { const b = el('button', 'dugme', 'Sepete ekle'); b.type = 'button'; b.onclick = () => ekle([{ id: p.v, quantity: 1 }], b); d.append(b); }
  k.append(d); return k;
};
const ciz = (m, son) => {
  if (m.k === 'b') { akis.append(el('p', 'dm dm--ben', m.t)); return; }
  const s = el('div', 'dm'); m.t.split('\n').forEach(t => s.append(el('p', '', t))); akis.append(s);
  if (m.u?.length) { const l = el('ul', 'dkl'); m.u.forEach(([id, es]) => { const k = kart(id, es, !!m.kit); if (k) l.append(k); }); akis.append(l); }
  if (m.b?.length) { const l = el('p', 'dbg'); m.b.forEach(([t, h]) => { const a = el('a', 'bag', t); a.href = h; if (/^https:\/\/wa/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; } l.append(a); }); akis.append(l); }
  if (m.kit) { const b = el('button', 'dugme dugme--tam', window.ViadoraKit ? 'Beşini sete koy' : 'Bu 5 kokuyla seti aç'); b.type = 'button'; b.onclick = () => kitKur(m.kit); akis.append(b); }
  if (son && m.c?.length) { const l = el('div', 'cip dcip'); m.c.forEach(c => { const [t, q] = Array.isArray(c) ? c : [c, c], b = el('button', '', t); b.type = 'button'; b.onclick = () => gonder(q, t); l.append(b); }); akis.append(l); }
};
const kaydir = h => akis.scrollTo({ top: h ? h.offsetTop - 12 : akis.scrollHeight, behavior: 'auto' });
const hepsiniCiz = () => { akis.replaceChildren(); durum.log.forEach((m, i) => ciz(m, i === durum.log.length - 1)); kaydir(); };
const soyle = m => { m.t ||= 'Bu konuda ekibimiz yardımcı olsun, WhatsApp\'tan yazabilirsin.'; $$('.dcip', akis).forEach(x => x.remove()); durum.log.push(m); const n = akis.children.length; ciz(m, true); kaydet(); if (m.u?.length) kaydir(akis.children[Math.max(0, n - 1)]); else kaydir(); };
const kitKur = ids => {
  const l = ids.map(bul).filter(Boolean);
  if (window.ViadoraKit) { window.ViadoraKit.kur(l.map(p => p.id)); $('[data-danisman-kapat]', kok).click(); return; }
  try { localStorage.setItem('viadora-kit', JSON.stringify(l.map(p => p.id))); } catch { /* kapali */ } location.href = kok.dataset.kit;
};

/* ---- sohbet ---- */
const CINS = [['Kadın', 'kadın'], ['Erkek', 'erkek'], ['Fark etmez', 'unisex']], TARZ = ['Ferah', 'Tatlı', 'Çiçeksi', 'Odunsu', 'Baharatlı', 'Pudralı'];
const BASLA = [['Koku önerisi istiyorum', 'öneri istiyorum'], ['Sevdiğim parfümün muadili', 'muadil arıyorum'], ['Hediye seçiyorum', 'hediye arıyorum'], ['Deneme seti hazırla', 'deneme seti hazırla']];
const DAHA = ['Başka göster', 'Daha ferah', 'Daha tatlı', 'Daha hafif', 'Deneme seti hazırla', 'Baştan başla'];
const ozet = p => [p.cins && p.cins.toLocaleLowerCase('tr'), ...Object.keys(p.iste).map(k => K.OZ[k][0]), ...Object.keys(p.nota).map(k => K.NOTA[k][0].toLocaleLowerCase('tr')), ...Object.keys(p.isteme).map(k => K.OZ[k][0] + ' olmayan'), ...Object.keys(p.notasiz).map(k => K.NOTA[k][0].toLocaleLowerCase('tr') + ' içermeyen'), p.encok && `en fazla ${para(p.encok)}`, p.enaz && `en az ${para(p.enaz)}`].filter(Boolean).join(', ');
const onerVer = (bas, yeni) => {
  const p = durum.p, bz = durum.benzer && bul(durum.benzer); if (yeni) durum.gos = [];
  const l = K.oner(p, urunler, { haric: durum.gos, n: 3, benzer: bz });
  if (!l.length) {
    if (durum.gos.length) { durum.gos = []; return { k: 's', t: 'Bu isteğe uyanların hepsini gösterdim. İsteğini biraz değiştirelim mi?', c: ['Daha ferah', 'Daha tatlı', 'Daha yoğun', 'Baştan başla'] }; }
    return { k: 's', t: `Şu isteğe tam uyan bir parfüm bulamadım: ${ozet(p)}. Bir ölçütü gevşetelim ya da ekibimize soralım.`, c: ['Baştan başla', ...TARZ.slice(0, 3)], b: [["WhatsApp'tan sor", wa('Merhaba, şöyle bir koku arıyorum: ' + ozet(p))]] };
  }
  durum.gos.push(...l.map(x => x.p.id)); durum.son = l[0].p.id;
  const zayif = !bz && l[0].puan < .45, t = bas || (bz ? `${bz.a} kokusuna yakın, notaları benzeyenler:` : zayif ? 'Tam karşılığı az ama en yakınları bunlar:' : `${ozet(p) ? ozet(p).replace(/^./, x => x.toLocaleUpperCase('tr')) + ' için ' : ''}önerilerim:`);
  return { k: 's', t, u: l.map(x => [x.p.id, x.es]), c: DAHA };
};
const kitVer = () => {
  const p = durum.p; if (!p.cins) { durum.bekle = 'kit'; return { k: 's', t: 'Seti kimin için hazırlayalım?', c: CINS }; }
  if (K.bos(p)) { durum.bekle = 'kit'; return { k: 's', t: 'Nasıl kokular olsun?', c: [...TARZ, ['Karışık olsun', 'karışık']] }; }
  let l = K.oner(p, urunler, { n: 5, tester: true }).map(x => [x.p.id, x.es]);
  if (l.length < 5) { const v = l.map(x => x[0]); l = l.concat(K.oner({ ...bosP(), cins: p.cins, notasiz: p.notasiz, isteme: p.isteme }, urunler, { n: 5 - l.length, tester: true, haric: v }).map(x => [x.p.id, []])); }
  if (l.length < 5) return { k: 's', t: 'Bu ölçütlerle seti dolduracak kadar koku bulamadım. Sayfada kendin seçebilirsin.', b: [['Deneme setini aç', kok.dataset.kit]], c: ['Baştan başla'] };
  durum.bekle = null; const f = kok.dataset.kitFiyat;
  return { k: 's', t: `Sana bu 5 kokuluk seti hazırladım. Her biri 5 ml${f ? `, set ${f}` : ''}. Sayfada dilediğini değiştirebilirsin.`, u: l, kit: l.map(x => x[0]), c: ['Baştan başla'] };
};
const KARISIK = { ...bosP(), iste: { ferah: 1, ciceksi: 1, odunsu: 1, tatli: 1 } };
const yanitla = metin => {
  const q = sade(metin).trim(), var_ = r => r.test(q), W = [["WhatsApp'tan yaz", wa('Merhaba, ' + metin)]];
  if (var_(/^(bastan basla|sifirla|yeniden basla)/)) { durum.p = bosP(); durum.gos = []; durum.benzer = null; durum.son = null; durum.bekle = null; return { k: 's', t: 'Tamam, baştan alalım. Kimin için bakıyoruz?', c: CINS }; }
  if (var_(/\b(alerji\w*|hamile\w*|emzir\w*|astim\w*|egzama\w*|bebek\w*|ilac\w*|hassas cilt\w*|zararli\w*|kanser\w*)\b/)) return { k: 's', t: BILGI.saglik, b: W };
  if (var_(/\b(siparisim\w*|takip no|kargo takip|kargom\w*|siparis takib\w*)\b/)) return { k: 's', t: 'Siparişinin durumunu buradan göremiyorum. Kargo takip numaran e-postana geliyor. Sipariş numaranla WhatsApp\'tan yazarsan ekibimiz bakar.', b: W };
  if (var_(/\b(deneme set\w*|tanisma kit\w*|tester\w*|deneme boy\w*|set hazirla\w*|setim\w*|kucuk boy\w*)\b/)) { durum.p = K.birlestir(durum.p, K.coz(metin)); return kitVer(); }
  if (var_(/\b(iade\w*|degisim\w*|iptal\w*|cayma)\b/)) return { k: 's', t: BILGI.iade, b: [['İade politikası', '/viadora-onizleme/policies/refund-policy'], ...W] };
  if (var_(/\b(kargo\w*|teslimat\w*|ne zaman gelir|kac gunde|gonderim\w*)\b/)) return { k: 's', t: BILGI.kargo, b: [['Kargo politikası', '/viadora-onizleme/policies/shipping-policy']], c: BASLA };
  if (var_(/\b(hediye paket\w*|paketle\w*|hediye not\w*)\b/)) return { k: 's', t: BILGI.hediye, b: W, c: BASLA };
  if (var_(/\b(kampanya\w*|indirim\w*|kupon\w*|3 al|cok al)\b/)) return { k: 's', t: BILGI.kampanya, b: [['Çok Al Az Öde', '/viadora-onizleme/pages/cok-al-az-ode']], c: BASLA };
  if (var_(/\b(kac ml|ml|boyut\w*|kac mililitre)\b/)) return { k: 's', t: BILGI.boyut, c: ['Deneme seti hazırla'] };
  if (var_(/\b(kac saat|kalicilig\w*|ne kadar kalici|ne kadar kalir|kalici mi)\b/)) return { k: 's', t: BILGI.kalicilik, c: [['Yoğun kokular öner', 'yoğun ve kalıcı koku'], ...BASLA.slice(1, 2)] };
  if (var_(/\b(orijinal mi\w*|sahte\w*|gercek mi|muadil ne|muadil nedir|taklit\w*|replika)\b/)) return { k: 's', t: BILGI.muadil, b: [['Muadil koku listesi', '/viadora-onizleme/pages/muadil-parfum-listesi']], c: BASLA };
  if (var_(/\b(taksit\w*|kapida odeme|havale\w*|eft|odeme\w*)\b/)) return { k: 's', t: 'Ödeme seçeneklerini ödeme sayfasında görebilirsin. Özel bir sorun varsa WhatsApp\'tan yaz.', b: W };
  if (var_(/\b(insan\w*|temsilci\w*|yetkili\w*|musteri hizmet\w*|canli destek|whatsapp)\b/)) return { k: 's', t: 'Ekibimize WhatsApp\'tan ulaşabilirsin.', b: W };
  if (var_(/\b(robot\w*|yapay zeka\w*|gercek kisi\w*|bot mu\w*)\b/)) return { k: 's', t: 'Ben otomatik yanıt veren bir danışmanım. Önerilerimi parfümlerin nota ve açıklama bilgilerine bakarak seçiyorum.', c: BASLA };

  if (durum.bekle === 'kit' && var_(/karisik/)) { durum.p = { ...KARISIK, cins: durum.p.cins, notasiz: durum.p.notasiz }; return kitVer(); }
  if (var_(/^(baska\w*|digerler\w*|devam|farkli\w*)\b/)) return onerVer(null, false);

  const ad = K.adBul(metin, urunler); let kalan = metin;
  if (ad?.soz) kalan = sade(metin).split(/\s+/).filter(t => !ad.soz.includes(t.replace(/'\w*$/, '').replace(/[^a-z0-9]/g, ''))).join(' ');
  const c = K.coz(kalan), benzerMi = /\b(gibi|benzer\w*|benzeyen\w*|yerine|tarzi\w*|daha|andiran)\b/.test(q);
  if (ad && ad.tur !== 'kod' && benzerMi) { const b = ad.l[0]; durum.benzer = b.id; durum.p = K.birlestir({ ...bosP(), cins: b.c === 'Unisex' ? durum.p.cins : b.c }, c); const m = onerVer(null, true); if (m.u) m.t = `${b.a} (${b.i}) ${K.bos(c) ? 'kokusuna notaları en yakın' : 'çizgisinde, istediğin yöne yakın'} parfümler:`; return m; }
  if (ad) {
    const l = c.cins ? ad.l.filter(p => p.c === c.cins || p.c === 'Unisex') : ad.l, v = (l.length ? l : ad.l).slice().sort((a, b) => b.s - a.s).slice(0, 4); durum.gos = v.map(p => p.id); durum.son = v[0].id;
    const nt = v.length === 1 && v[0].n.filter(Boolean);
    return { k: 's', t: (ad.tur === 'marka' ? `Bu markadan ilham alan ${ad.l.length} parfümümüz var. İlk ${v.length} tanesi:` : v.length > 1 ? 'Şunlar var:' : 'Evet, karşılığı var:') + (nt?.length ? `\nNotaları: ${nt.join(', ')}` : ''), u: v.map(p => [p.id, []]), b: ad.l.length > 4 ? [['Tümünü gör', '/viadora-onizleme/search?type=product&q=' + encodeURIComponent(metin)]] : null, c: [['Buna benzer başka', `${v[0].k} benzeri`], 'Deneme seti hazırla', 'Baştan başla'] };
  }
  if (/\bbenzer\w*/.test(q)) { const k = q.match(/\b([a-z])(\d{3})\b/); if (k) { const b = urunler.find(p => sade(p.k) === k[0]); if (b) { durum.benzer = b.id; durum.p = { ...bosP(), cins: b.c === 'Unisex' ? undefined : b.c }; return onerVer(null, true); } } }
  if (var_(/\bmuadil\w*/) && K.bos(c)) return { k: 's', t: 'Sevdiğin orijinal parfümün adını ya da markasını yaz, karşılığını bulayım. Örneğin “Dior Sauvage”.', b: [['Tüm liste', '/viadora-onizleme/pages/muadil-parfum-listesi']] };
  const butce = c.enaz != null || c.encok != null || c.ucuz;
  if (!K.bos(c) || c.cins || butce) {
    const once = durum.p, baskasi = once.cins && c.cins && once.cins !== c.cins; if (baskasi) durum.benzer = null; durum.p = K.birlestir(baskasi && !K.bos(c) ? bosP() : durum.p, c); if (!/\bdaha\b/.test(q) && !K.bos(c) && durum.benzer) durum.benzer = null;
    if (durum.bekle === 'kit') return kitVer();
    if (K.bos(durum.p) && !butce && !durum.benzer) return { k: 's', t: durum.p.cins === 'Unisex' ? 'Tamam. Nasıl bir koku seversin?' : `Tamam, ${durum.p.cins.toLocaleLowerCase('tr')} için bakıyorum. Nasıl bir koku olsun?`, c: [...TARZ, ['Emin değilim', 'günlük kullanım için']] };
    const m = onerVer(null, !/\bdaha\b/.test(q)); if (!durum.p.cins && m.u) { m.t += '\nKimin için olduğunu seçersen daraltabilirim.'; m.c = [...CINS, ...DAHA.slice(0, 1)]; } if (once.cins && c.cins && once.cins !== c.cins && m.u) m.t = `${c.cins} parfümlerine geçtim.\n` + m.t; return m;
  }
  if (var_(/\b(hediye\w*|sevgilim\w*|esim\w*|arkadas\w*)\b/)) return { k: 's', t: 'Güzel fikir! Kimin için bakıyoruz?', c: CINS };
  if (var_(/\b(oner\w*|ariyorum|bul\w*|hangi\w*|kararsiz\w*|ne alsam|bilmiyorum|yardim\w*)\b/)) return { k: 's', t: 'Birlikte bulalım. Kimin için bakıyoruz?', c: CINS };
  if (var_(/\b(tesekkur\w*|sag ?ol\w*|eyvallah|harika|super)\b/)) return { k: 's', t: 'Rica ederim! Başka bir koku bakalım mı?', c: ['Başka göster', 'Baştan başla'] };
  if (var_(/^(merhaba\w*|selam\w*|slm|mrb|iyi (gunler|aksamlar)|gunaydin|hey)\b/)) return { k: 's', t: 'Merhaba! Nasıl yardımcı olayım?', c: BASLA };
  return { k: 's', t: 'Bunu tam anlayamadım. Parfüm adı, koku tarzı (ferah, tatlı, odunsu), mevsim ya da bütçe yazabilirsin. Dilersen ekibimize de sorabilirsin.', c: BASLA, b: W };
};
let mesgul = false;
const gonder = async (q, gorunen) => {
  if (mesgul) return; mesgul = true; soyle({ k: 'b', t: gorunen || q }); const b = el('div', 'dm dm--yaz'); b.innerHTML = '<i></i><i></i><i></i><span class="gizli">Yazıyor</span>'; akis.append(b); kaydir();
  try { const [, v] = await Promise.all([new Promise(t => setTimeout(t, 450)), veriAl()]); const y = v && yanitla(q); b.remove(); soyle(y); }
  catch (h) { b.remove(); console.error(h); soyle({ k: 's', t: 'Ürün bilgisine ulaşamadım. Birazdan tekrar dene ya da WhatsApp\'tan yaz.', b: [["WhatsApp'tan yaz", wa('Merhaba, ' + q)]] }); }
  mesgul = false;
};
form.addEventListener('submit', e => { e.preventDefault(); const q = girdi.value.trim(); if (!q || mesgul) return; girdi.value = ''; gonder(q); });
const basla = () => { durum = { log: [], p: bosP(), gos: [], son: null, benzer: null, bekle: null }; akis.replaceChildren(); soyle({ k: 's', t: BILGI.karsilama, c: BASLA }); };
$('[data-danisman-sifirla]', kok).addEventListener('click', basla);
let kurulu = false;
window.Danisman = { ac: async soru => {
  if (!kurulu) { kurulu = true; let e; try { e = JSON.parse(sessionStorage.getItem(ANAHTAR)); } catch { /* bozuk */ } if (e?.log?.length) { durum = e; try { await veriAl(); } catch { /* kartsiz cizilir */ } if (urunler) hepsiniCiz(); else basla(); } else { basla(); veriAl().catch(() => {}); } }
  if (soru) gonder(soru);
} };
})();
