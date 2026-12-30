/* Koku bilgisi: cümleden istek çıkarır, ürünleri açıklama ve notalarına göre puanlar.
   Hem koku danışmanı hem deneme seti süzgeçleri kullanır. Veri dışarı gönderilmez. */
(() => {
'use strict';
const sade = s => (s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´]/g, "'");
/* ad: [ekranda görünen, müşterinin cümlesinde aranan, ürün metninde aranan] */
const OZ = {
  ferah: ['ferah', /\b(ferah\w*|taze\w*|fresh\w*|serin\w*|narenciye\w*|turuncgil\w*|limonlu|deniz|okyanus)\b/g, /\b(ferah\w*|taze\w*|fresh\w*|serin\w*|narenciye\w*|turuncgil\w*|limon\w*|greyfurt\w*|yuzu|nane\w*|okyanus\w*|deniz\w*|akdeniz\w*)\b/g],
  tatli: ['tatlı', /\b(tatli\w*|seker\w*|gurme\w*|gourmand\w*)\b/g, /\b(tatli\w*|seker\w*|gurme\w*|gourmand\w*|karamel\w*|praline?\w*|cikolata\w*|vanilya\w*|tonka\w*)\b/g],
  ciceksi: ['çiçeksi', /\b(cicek\w*|floral\w*)\b/g, /\b(cicek\w*|floral\w*|yasemin\w*|gul|gulu\w*|sumbulteber\w*|sakayik\w*|frezya\w*|manolya\w*|zambak\w*|gardenya\w*)\b/g],
  odunsu: ['odunsu', /\b(odun\w*|agacsi\w*|woody)\b/g, /\b(odun\w*|sedir\w*|sandal\w*|vetiver\w*|guve otu\w*|guaiac\w*|kasmir agac\w*)\b/g],
  baharatli: ['baharatlı', /\b(baharat\w*|spicy)\b/g, /\b(baharat\w*|karabiber\w*|pembe biber\w*|kakule\w*|tarcin\w*|zencefil\w*|safran\w*|karanfil\w*)\b/g],
  pudrali: ['pudralı', /\b(pudra\w*)\b/g, /\b(pudra\w*|iris\w*|heliotrop\w*)\b/g],
  meyveli: ['meyvemsi', /\b(meyve\w*|fruity)\b/g, /\b(meyve\w*|seftali\w*|armut\w*|ahududu\w*|cilek\w*|kiraz\w*|visne\w*|elma\w*|mango\w*|ananas\w*|frenk uzumu\w*|erik\w*)\b/g],
  amber: ['amberli', /\b(amber\w*|oryantal\w*|dogulu)\b/g, /\b(amber\w*|oryantal\w*|recine\w*|labdanum\w*|laden\w*|benzoin\w*)\b/g],
  oud: ['oud ve tütsü', /\b(oud|ud|tutsu\w*|dumans\w*)\b/g, /\b(oud\w*|ud agac\w*|od agac\w*|tutsu\w*|buhur\w*|olibanum\w*|dumans\w*)\b/g],
  deri: ['deri', /\b(deri(?!n)\w*|leather)\b/g, /\b(deri(?!n)\w*|suet\w*)\b/g],
  temiz: ['temiz', /\b(temiz\w*|sabun\w*|pudramsi temiz|dus sonrasi|yeni yikanmis)\b/g, /\b(temiz\w*|sabun\w*|beyaz misk\w*|pamuk\w*)\b/g],
  yaz: ['yaz', /\b(yaz|yazin|yazlik\w*|yaza|sicak hava\w*)\b/g, /\b(yaz|yazin|yazlik\w*|sicak hava\w*|sicak yaz\w*)\b/g],
  kis: ['kış', /\b(kis|kisin|kislik\w*|kisa uygun|soguk hava\w*)\b/g, /\b(kis|kisin|kislik\w*|soguk hava\w*|soguk gun\w*)\b/g],
  bahar: ['bahar', /\b(ilkbahar\w*|bahar(?!at)\w*)\b/g, /\b(ilkbahar\w*|bahar(?!at)\w*)\b/g],
  sonbahar: ['sonbahar', /\b(sonbahar\w*|guz)\b/g, /\b(sonbahar\w*)\b/g],
  gunduz: ['günlük kullanım', /\b(gunluk\w*|gunduz\w*|ofis\w*|is yeri\w*|isyeri\w*|ise giderken|iste|okul\w*|universite\w*|her gun)\b/g, /\b(gunluk\w*|gunduz\w*|ofis\w*|is hayat\w*|her gun\w*)\b/g],
  gece: ['gece ve davet', /\b(gece\w*|aksam\w*|davet\w*|dugun\w*|ozel gun\w*|parti\w*|kutlama\w*)\b/g, /\b(gece\w*|aksam\w*|davet\w*|ozel gun\w*|ozel an\w*)\b/g],
  romantik: ['romantik', /\b(romantik\w*|bulusma\w*|cekici\w*|seksi\w*|bastan cikar\w*|sevgililer gunu\w*|randevu\w*|date)\b/g, /\b(romantik\w*|cekici\w*|bastan cikar\w*|sehvet\w*|tutku\w*)\b/g],
  yogun: ['yoğun ve iz bırakan', /\b(yogun\w*|guclu\w*|kalici\w*|agir\w*|iddiali\w*|iz birak\w*|fark edil\w*|sert)\b/g, /\b(yogun\w*|guclu\w*|kalici\w*|iddiali\w*|iz birak\w*|carpici\w*)\b/g],
  hafif: ['hafif', /\b(hafif\w*|sade\w*|yumusak\w*|bas agrit\w*|rahatsiz etmey\w*|zarif\w*)\b/g, /\b(hafif\w*|zarif\w*|yumusak\w*|minimal\w*|narin\w*)\b/g]
};
const ZIT = { yogun: 'hafif', hafif: 'yogun' };
/* tek tek nota adları */
const NOTA = Object.fromEntries(`vanilya:vanilya|vanilla:Vanilya;yasemin:yasemin:Yasemin;gul:gul|gulu|gullu|rose:Gül;lavanta:lavanta:Lavanta;bergamot:bergamot:Bergamot;paculi:paculi:Paçuli;sandal:sandal:Sandal ağacı;sedir:sedir:Sedir;vetiver:vetiver|guve otu:Vetiver;misk:misk|musk:Misk;kahve:kahve|coffee:Kahve;tutun:tutun|tobacco:Tütün;kiraz:kiraz|visne|cherry:Kiraz;cilek:cilek:Çilek;seftali:seftali|peach:Şeftali;armut:armut:Armut;elma:elma:Elma;ahududu:ahududu:Ahududu;ananas:ananas:Ananas;mango:mango:Mango;hindistancevizi:hindistan cevizi|hindistancevizi|coconut:Hindistan cevizi;karamel:karamel:Karamel;cikolata:cikolata|kakao:Çikolata;bal:bal|balli:Bal;tarcin:tarcin:Tarçın;safran:safran:Safran;kakule:kakule:Kakule;zencefil:zencefil:Zencefil;karabiber:karabiber:Karabiber;limon:limon:Limon;portakal:portakal|mandalina:Portakal ve mandalina;greyfurt:greyfurt:Greyfurt;nane:nane:Nane;iris:iris:İris;menekse:menekse:Menekşe;tonka:tonka:Tonka fasulyesi;badem:badem:Badem;incir:incir:İncir;orkide:orkide:Orkide;sumbulteber:sumbulteber|tuberoz:Sümbülteber;leylak:leylak:Leylak;ylang:ylang:Ylang-ylang;neroli:neroli|portakal cicegi:Neroli;cay:cay:Çay;rom:rom|konyak|viski:Rom ve konyak`.split(';').map(x => { const [k, r, ad] = x.split(':'); return [k, [ad, new RegExp(`\\b(${r.split('|').map(t => t.length > 4 ? t + '\\w*' : t + '(?:li|lu|si|su|yi|i|u)?').join('|')})\\b`, 'g')]]; }));

const say = (m, r) => { r.lastIndex = 0; return (m.match(r) || []).length; };
/* ürünü bir kez okur: her özelliğin gücü 0..1 */
const hazirla = p => {
  const n = sade((p.n || []).join(' , ')), d = sade(p.d); p._o = {}; p._n = {};
  for (const k in OZ) { const a = say(n, OZ[k][2]), b = say(d, OZ[k][2]); p._o[k] = Math.min(1, a * .4 + (b ? .3 + b * .2 : 0)); }
  for (const k in NOTA) { const a = say(n, NOTA[k][1]), b = say(d, NOTA[k][1]); p._n[k] = a ? 1 : b ? .8 : 0; }
  p._ad = sade(p.i + ' ' + p.t).replace(/[^a-z0-9]+/g, ' ').trim(); p._mz = d; return p;
};

const DUR = new Set('parfum parfumu parfumum parfume koku kokusu kokuyu kokular muadil muadili benzer benzeri gibi tarzi tarzinda var mi mu bana bir bi icin istiyorum ariyorum onerir misin misiniz oner onerin orijinal the de la le for men women woman man of and her him his ve ile ya da ama daha cok az en olan olsun bu su ne hangi sizde lutfen merhaba selam kadin erkek unisex edp intense extrait parfums tom black love red blue good girl first night zen idole hero gold bir'.split(' '));
const TAKMA = [[/\bysl\b/g, 'yves saint laurent'], [/\bjpg\b/g, 'jean paul gaultier'], [/\blv\b/g, 'louis vuitton'], [/\bmfk\b/g, 'maison francis kurkdjian'], [/\bbr ?540\b/g, 'baccarat rouge 540'], [/\bbdc\b/g, 'bleu de chanel'], [/\bchannel\b/g, 'chanel'], [/\bmarly\b/g, 'marly'], [/\bsavage\b|\bsovage\b|\bsuvaj\b|\bsavaj\b/g, 'sauvage'], [/\bbakara\w*\b|\bbacarat\b/g, 'baccarat'], [/\baventos\b|\baventüs\b/g, 'aventus'], [/\bversaçe\b/g, 'versace']];
const uzak = (a, b) => { if (Math.abs(a.length - b.length) > 1) return 9; let o = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); o = y; } return o[b.length]; };
/* cümlede geçen orijinal parfüm adı ya da Viadora kodu */
const adBul = (metin, urunler) => {
  let q = sade(metin); TAKMA.forEach(([r, y]) => { q = q.replace(r, y); });
  const kod = q.match(/\b([a-z])\s?-?(\d{3})\b/); if (kod) { const u = urunler.filter(p => sade(p.k) === kod[1] + kod[2]); if (u.length) return { tur: 'kod', l: u }; }
  q = q.replace(/'\w{1,4}\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); const soz = q.split(' ').filter(Boolean);
  const df = adBul.df ||= (() => { const m = new Map(); urunler.forEach(p => new Set(p._ad.split(' ')).forEach(t => m.set(t, (m.get(t) || 0) + 1))); return m; })();
  const tam = urunler.filter(p => sade(p.a).replace(/[^a-z0-9]+/g, ' ').trim() === q && q.length > 2); if (tam.length) return { tur: 'ad', l: tam, soz };
  const kokuSozu = t => Object.values(OZ).some(o => say(t, o[1])) || Object.values(NOTA).some(o => say(t, o[1]));
  const puan = urunler.map(p => {
    const ad = p._ad.split(' '); let s = 0, guclu = 0, es = 0;
    soz.forEach(t => {
      let v = ad.includes(t) ? 1 : 0; if (!v && t.length > 5 && !kokuSozu(t) && !DUR.has(t) && !df.has(t) && ad.some(a => a.length > 5 && uzak(a, t) === 1)) v = .85;
      if (!v) return; es++; const zayif = DUR.has(t) || t.length < 3 || kokuSozu(t); s += v * (zayif ? .25 : 1 / Math.sqrt(df.get(t) || 1)) ; if (!zayif) guclu++;
    });
    /* tamamı zayıf sözcüklerden oluşan adlar (Good Girl, Black Opium) art arda geçiyorsa sayılır */
    for (let i = 0; i < soz.length - 1; i++) { const iki = soz[i] + ' ' + soz[i + 1]; if (iki.length > 7 && (' ' + p._ad + ' ').includes(' ' + iki + ' ') && !(DUR.has(soz[i]) && ['de', 'la', 'le', 'for', 'the', 'of'].includes(soz[i + 1])) && !(kokuSozu(soz[i]) && kokuSozu(soz[i + 1]))) { s += .9; guclu++; } }
    return { p, s, guclu, oran: es / ad.length };
  }).filter(x => x.guclu).sort((a, b) => b.s - a.s || b.oran - a.oran);
  if (!puan.length) return null;
  const en = puan[0].s, l = puan.filter(x => x.s > en - .02).map(x => x.p);
  return { tur: l.length > 4 ? 'marka' : 'ad', l, soz: soz.filter(t => !/^(ve|de|la)$/.test(t) && l[0]._ad.split(' ').includes(t)) };
};

const OLUMSUZ = /\b(sevm\w*|istem\w*|olmasin|olmayan\w*|haric|disinda|nefret\w*|rahatsiz ed\w*|kokmasin|bogucu|degil|icermesin|icermeyen|bas agrisi yap\w*|mide bulan\w*)\b/;
/* cümleden istekler: {iste:{}, isteme:{}, nota:{}, notasiz:{}, cins, enaz, encok} */
const coz = metin => {
  let q = ' ' + sade(metin).replace(/[^a-z0-9.,;:!?'\s-]+/g, ' ') + ' ';
  const r = { iste: {}, isteme: {}, nota: {}, notasiz: {} };
  if (/\b(hem kadin hem erkek|unisex|uniseks|fark etmez|farketmez|ikimiz)\b/.test(q)) r.cins = 'Unisex';
  else if (/\b(erkek arkadas\w*|kocam\w*|babam\w*|babama|abim\w*|abime|oglum\w*|dayim\w*|amcam\w*|dedem\w*|damat\w*|erkek\w*|adam\w*|bay|baylar)\b/.test(q)) r.cins = 'Erkek';
  else if (/\b(kiz arkadas\w*|karim\w*|karima|annem\w*|anneme|ablam\w*|teyzem\w*|halam\w*|kizim\w*|gelinim\w*|gelinlik|kadin\w*|bayan\w*|hanim\w*|kiz\w*)\b/.test(q)) r.cins = 'Kadın';
  const f = q.replace(/(\d)\.(\d{3})/g, '$1$2'), b = f.match(/(\d{3,5})\s*(?:-|ile)\s*(\d{3,5})/), t = f.match(/(\d{3,5})\s*(tl|lira\w*|₺)?\s*'?\w{0,3}\s*(alti\w*|kadar|gecme\w*|asma\w*|max\w*|butce\w*)/) || f.match(/(?:max\w*|en fazla|butce\w*)\s*\w{0,6}\s*(\d{3,5})/), u = f.match(/(\d{3,5})\s*(tl|lira\w*)?\s*(ustu\w*|uzeri\w*)/);
  if (b && +b[2] > +b[1]) { r.enaz = +b[1] * 100; r.encok = +b[2] * 100; } else if (t) r.encok = +t[1] * 100; else if (u) r.enaz = +u[1] * 100;
  if (/\b(uygun fiyat\w*|ucuz\w*|ekonomik\w*|hesapli\w*)\b/.test(q)) r.ucuz = true;
  /* olumsuz parçaları ayır: "ferah olsun ama tatlı olmasın" */
  const par = q.replace(/\b(olsun|seviyor\w*|severim|istiyor\w*|sevm\w*|istem\w*|olmasin|kokmasin|icermesin|olmayan\w*)\b/g, '$1 ; ').split(/[;,.!?]|\b(?:ama|fakat|ancak|lakin)\b/);
  par.forEach(x => {
    const yok = OLUMSUZ.test(x);
    for (const k in NOTA) if (say(x, NOTA[k][1])) (yok ? r.notasiz : r.nota)[k] = 1;
    for (const k in OZ) if (say(x, OZ[k][1])) { if (yok) { if (ZIT[k]) r.iste[ZIT[k]] = 1; else r.isteme[k] = 1; } else r.iste[k] = 1; }
    if (/\b(\w+)siz\b/.test(x)) { const m = x.match(/\b(\w+?)s[iu]z\b/); if (m) for (const k in NOTA) if (say(m[1], NOTA[k][1])) { r.notasiz[k] = 1; delete r.nota[k]; } if (/\bsekersiz\b/.test(x)) { r.isteme.tatli = 1; delete r.iste.tatli; } }
  });
  if (/\bdeniz\b/.test(q)) r.iste.ferah = 1;
  return r;
};
const bos = r => !Object.keys(r.iste).length && !Object.keys(r.nota).length && !Object.keys(r.isteme).length && !Object.keys(r.notasiz).length;
/* yeni istek eskisinin üstüne yazılır */
const birlestir = (a, y) => {
  const s = { iste: { ...a.iste }, isteme: { ...a.isteme }, nota: { ...a.nota }, notasiz: { ...a.notasiz }, cins: y.cins || a.cins, enaz: y.enaz ?? a.enaz, encok: y.encok ?? a.encok, ucuz: y.ucuz || a.ucuz };
  for (const k in y.iste) { s.iste[k] = 1; delete s.isteme[k]; if (ZIT[k]) delete s.iste[ZIT[k]]; } for (const k in y.isteme) { s.isteme[k] = 1; delete s.iste[k]; }
  for (const k in y.nota) { s.nota[k] = 1; delete s.notasiz[k]; } for (const k in y.notasiz) { s.notasiz[k] = 1; delete s.nota[k]; } return s;
};
/* istek -> sıralı ürünler, her biri için gerçekten eşleşen özelliklerle */
const oner = (r, urunler, secenek = {}) => {
  const { haric = [], n = 3, tester = false, benzer = null } = secenek;
  const uygun = p => p.s && !haric.includes(p.id) && (!tester || p.e) && (!r.cins || p.c === r.cins || p.c === 'Unisex') && (!r.encok || p.p <= r.encok) && (!r.enaz || p.p >= r.enaz) && !Object.keys(r.notasiz).some(k => p._n[k] > 0) && (!benzer || p.id !== benzer.id);
  const l = urunler.filter(uygun).map(p => {
    let s = 0, m = 0; const es = [];
    for (const k in r.nota) { m += 1.6; s += 1.6 * p._n[k]; if (p._n[k]) es.push(NOTA[k][0]); }
    for (const k in r.iste) { m += 1; s += p._o[k]; if (p._o[k] >= .3) es.push(OZ[k][0]); }
    for (const k in r.isteme) { if (!m) m = 1; s -= 1.1 * p._o[k]; }
    if (benzer) { m += 2.4; let u = 0, a = 0, b = 0; const ort = []; for (const k in NOTA) { u += p._n[k] * benzer._n[k]; a += p._n[k] ** 2; b += benzer._n[k] ** 2; if (p._n[k] && benzer._n[k]) ort.push(NOTA[k][0]); } for (const k of ['ferah', 'tatli', 'ciceksi', 'odunsu', 'baharatli', 'pudrali', 'meyveli', 'amber', 'oud', 'deri', 'temiz', 'yogun', 'hafif']) { u += p._o[k] * benzer._o[k]; a += p._o[k] ** 2; b += benzer._o[k] ** 2; } s += 2.4 * u / (Math.sqrt(a * b) || 1); ort.slice(0, 4).forEach(x => { if (!es.includes(x)) es.push(x); }); }
    if (r.cins && p.c === r.cins) s += .08; if (r.ucuz) s -= p.p / 1e6; return { p, puan: m ? s / m : 0, es };
  });
  const istek = Object.keys(r.nota).length + Object.keys(r.iste).length;
  l.sort((a, b) => b.puan - a.puan || a.p.x - b.p.x); return l.filter(x => !istek || benzer || x.es.length).slice(0, n);
};
window.Koku = { sade, OZ, NOTA, hazirla, adBul, coz, bos, birlestir, oner };
})();
