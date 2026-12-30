/* 5'li deneme seti: secim, suzgec, tepsi, sepete ekleme */
document.addEventListener('DOMContentLoaded', () => {
  const { $, $$, sade, bildir, bekle, sakla } = window.Viadora, kok = $('.ds'); if (!kok || kok._hazir) return; kok._hazir = true;
  const boy = +kok.dataset.kit, azami = +kok.dataset.azami, liste = $('[data-kit-liste]', kok), mesaj = $('[data-kit-mesaj]', kok), dugme = $('[data-kit-ekle]', kok), tamamla = $('[data-kit-tamamla]', kok), yazi = dugme.textContent;
  let secili = [], cins = '', tarz = '', q = '', kutlandi = false;
  const kartlar = () => $$('.dsk', liste), kart = id => $(`.dsk[data-pid="${id}"]`, liste), adet = id => secili.filter(x => x === id).length;
  /* secilen parfumun kendi sise fotografi yuvaya oturur; ayni sise yeniden cizilmez, animasyon bir kez oynar */
  const doldur = (y, i, en, bosYazi) => {
    const k = secili[i] && kart(secili[i]), id = k ? secili[i] : ''; y._bos ??= bosYazi ? document.createTextNode(bosYazi) : y.firstElementChild;
    const eski = $('button', y); if (eski && y.dataset.id === id) { eski.dataset.kitCikar = i; return; }
    y.dataset.id = id; y.classList.toggle('dolu', !!k); if (!k) { y.replaceChildren(y._bos); return; }
    const b = document.createElement('button'), g = $('.dsk__g img', k); b.type = 'button'; b.dataset.kitCikar = i; b.setAttribute('aria-label', `${k.dataset.t} çıkar`);
    const f = document.createElement('span'); f.className = 'sfoto'; if (g) { const im = new Image(); im.src = g.src.replace(/width=\d+/, 'width=' + en); im.alt = ''; f.append(im); } b.append(f);
    b.insertAdjacentHTML('beforeend', '<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>');
    if (!bosYazi) { const n = document.createElement('small'); n.textContent = k.dataset.ad; b.append(n); } y.replaceChildren(b);
  };
  const ciz = () => {
    kartlar().forEach(k => { const n = adet(k.dataset.pid), r = $('.dsk__r', k); k.classList.toggle('var', n > 0); $('.kart__d', k).hidden = n > 0; $('.dsk__a', k).hidden = !n; $('[data-kit-adet]', k).textContent = n; r.hidden = !n; r.textContent = n > 1 ? `${n} adet sette` : 'Sette'; });
    $$('[data-kit-yuva]', kok).forEach((y, i) => doldur(y, i, 300, String(i + 1)));
    $$('[data-kit-sise]', kok).forEach((y, i) => doldur(y, i, 600));
    $('[data-kit-ozet]', kok).textContent = !secili.length ? 'Seçtiğin şişeler buraya yerleşir' : secili.length < boy ? `${secili.length}/${boy} şişe yerleşti` : 'Setin hazır';
    const kalan = boy - secili.length; mesaj.textContent = !secili.length ? `${boy} koku seç` : kalan ? `${kalan} koku daha seç` : 'Setin hazır'; dugme.disabled = kalan > 0; tamamla.hidden = !kalan;
    if (!kalan && !kutlandi) { kutlandi = true; if (typeof confetti === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) confetti({ particleCount: 90, spread: 70, origin: { y: .85 }, colors: ['#46658c', '#8fb0d0', '#f3f7fb'] }); } if (kalan) kutlandi = false;
    sakla.yaz('viadora-kit', secili);
  };
  const ekle = id => {
    id = String(id); if (!kart(id)) return false;
    if (secili.length >= boy) { bildir(`Setin dolu. Değiştirmek için önce birini çıkar.`); return false; }
    if (adet(id) >= azami) { bildir(`Aynı kokudan en fazla ${azami} tane seçebilirsin.`); return false; }
    secili.push(id); ciz(); return true;
  };
  const cikar = i => { if (i > -1) { secili.splice(i, 1); ciz(); } };
  /* suzgec: koku tarzi, urun aciklamasi ve notalarindan okunur */
  const hazirla = k => { if (k._m) return; const o = { i: k.dataset.i, t: k.dataset.t, n: [k.dataset.n], d: k.dataset.d }; window.Koku?.hazirla(o); k._o = o._o; k._m = sade(`${o.t} ${o.i} ${o.n}`); };
  const suz = () => {
    const s = sade(q).trim().split(/\s+/).filter(Boolean); let n = 0;
    kartlar().forEach(k => { hazirla(k); const g = (!cins || k.dataset.c === cins) && (!tarz || !k._o || k._o[tarz] >= .5) && s.every(x => k._m.includes(x)); k.hidden = !g; if (g) n++; });
    $('[data-kit-say]', kok).textContent = `${n} koku`; $('[data-kit-bos]', kok).hidden = n > 0;
  };
  kok.addEventListener('click', e => {
    const h = s => e.target.closest(s), k = h('.dsk'); let b;
    if (h('[data-kit-art]')) { const ilk = !adet(k.dataset.pid); if (ekle(k.dataset.pid) && ilk) $('.dsk__a [data-kit-art]', k).focus({ preventScroll: true }); }
    else if (h('[data-kit-azalt]')) { cikar(secili.lastIndexOf(k.dataset.pid)); if (!adet(k.dataset.pid)) $('.kart__d', k).focus({ preventScroll: true }); }
    else if (b = h('[data-kit-cikar]')) cikar(+b.dataset.kitCikar);
    else if (b = h('[data-cins]')) { cins = b.dataset.cins; $$('[data-cins]', kok).forEach(x => x.setAttribute('aria-pressed', x === b)); suz(); }
    else if (b = h('[data-tarz]')) { tarz = tarz === b.dataset.tarz ? '' : b.dataset.tarz; $$('[data-tarz]', kok).forEach(x => x.setAttribute('aria-pressed', x.dataset.tarz === tarz)); suz(); }
    else if (h('[data-kit-temizle]')) { cins = tarz = q = ''; $('#ds-ara').value = ''; $$('[data-cins],[data-tarz]', kok).forEach(x => x.setAttribute('aria-pressed', x.dataset.cins === '')); suz(); }
    else if (h('[data-kit-tamamla]')) { const l = kartlar().filter(x => !adet(x.dataset.pid)), g = l.filter(x => !x.hidden); [...g, ...l.filter(x => x.hidden && (!cins || x.dataset.c === cins))].slice(0, boy - secili.length).forEach(x => secili.push(x.dataset.pid)); ciz(); bildir('Kalanını ekranındaki listeden tamamladık. Dilediğini değiştirebilirsin.'); }
    else if (h('[data-kit-ekle]') && secili.length === boy) gonder();
  });
  $('#ds-ara').addEventListener('input', bekle(e => { q = e.target.value; suz(); }, 120));
  const gonder = async () => {
    dugme.classList.add('yuk'); dugme.disabled = true; const properties = {}; secili.forEach((id, i) => { properties['Parfüm ' + (i + 1)] = kart(id).dataset.t; });
    try {
      const r = await fetch('/viadora-onizleme/cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: [{ id: +kok.dataset.varyant, quantity: 1, properties }] }) });
      if (!r.ok) { const j = await r.json(); throw new Error(j.description || 'Set sepete eklenemedi, tekrar dene.'); }
      sakla.yaz('viadora-kit', []); location.href = '/viadora-onizleme/cart';
    } catch (h) { bildir(h.message === 'Failed to fetch' ? 'Bağlantı kurulamadı, tekrar dene.' : h.message); dugme.classList.remove('yuk'); dugme.disabled = false; }
  };
  const geri = l => { secili = []; l.map(String).forEach(id => { if (kart(id) && secili.length < boy && adet(id) < azami) secili.push(id); }); };
  window.ViadoraKit = { var: id => !!kart(id), ekle, kur: l => { geri(l); ciz(); bildir('Setin hazır. Dilediğini değiştirebilirsin.'); } };
  const basla = () => { geri(sakla.oku('viadora-kit')); kutlandi = secili.length === boy; ciz(); suz(); };
  (async () => {
    /* 250'den fazla deneme kokusu olursa kalan sayfalar */
    for (let i = +liste.dataset.sayfa + 1; i <= +liste.dataset.sayfalar; i++) { try { const d = new DOMParser().parseFromString(await (await fetch(`${location.pathname}?page=${i}&section_id=${kok.dataset.bolum}`)).text(), 'text/html'); liste.append(...$$('.dsk', d)); } catch { break; } }
    if (!window.Koku) await new Promise(t => { const x = document.createElement('script'); x.src = kok.dataset.motor; x.onload = x.onerror = t; document.head.append(x); });
    basla();
  })();
});
