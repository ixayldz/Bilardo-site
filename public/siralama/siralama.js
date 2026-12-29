'use strict';
(() => {
  // Supabase'in tarayıcı için yayınlanabilir anahtarı. Sorgu yalnız sıralama alanlarını sunar.
  const endpoint = 'https://hilawwrpchxhffilzzcl.supabase.co/rest/v1/rpc/bilardo_ladder';
  const apikey = 'sb_publishable_Z6T6DzWRKTgoPKliv-6u2Q_SRkfX24s';
  const $ = selector => document.querySelector(selector);
  const periods = document.querySelectorAll('[data-view]');
  const colors = ['#d1fc59','#6cceff','#ffcf71','#ff9276','#b8a5fd','#55e6c8'];
  const integer = new Intl.NumberFormat('tr-TR');
  const percent = new Intl.NumberFormat('tr-TR', { style: 'percent', maximumFractionDigits: 1 });
  const clock = new Intl.DateTimeFormat('tr-TR', { hour:'2-digit', minute:'2-digit', timeZone:'Europe/Istanbul' });
  const fold = value => value.trim().replace(/[İıi]/g,'I').toUpperCase();
  const limit = 10;
  let view = 'all', model = null, page = 1, pending = null, stale = false;

  function element(tag, text, cls) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function row(player) {
    const r = element('tr');
    const place = element('td');
    place.append(element('span', player.rank, 'place' + (player.rank <= 3 ? ' medal' + player.rank : '')));
    const person = element('th');
    person.scope = 'row';
    const name = element('div', undefined, 'name');
    const ball = element('span', player.nick.charAt(0).toLocaleUpperCase('tr-TR'), 'avatar');
    ball.setAttribute('aria-hidden','true');
    ball.style.setProperty('--swatch',colors[player.avatar]);
    name.append(ball, element('span', player.nick));
    person.append(name,element('span',player.wins + ' G · ' + player.draws + ' B · ' + player.losses + ' M · ' + integer.format(player.points) + ' P','mobile-stats'));
    r.append(place, person, element('td',integer.format(player.rating)));
    for (const key of ['games','wins','draws','losses']) r.append(element('td',integer.format(player[key]),'stats'));
    const share = player.wins / player.games;
    const cell = element('td'), line = element('div', undefined, 'percentage');
    const track = element('span', undefined, 'track'), fill = element('i');
    fill.style.width = (share * 100) + '%';
    track.append(fill);
    line.append(track,element('span',percent.format(share)));
    cell.append(line);
    r.append(cell,element('td',integer.format(player.points),'points'));
    return r;
  }

  function message(title, body, action) {
    $('#empty').hidden = false;
    $('#empty-title').textContent = title;
    $('#empty-body').textContent = body;
    $('#again').hidden = !action;
    $('#again').textContent = action || '';
  }

  function draw() {
    if (!model) return;
    const value = fold($('#query').value);
    const list = model.players.filter(p => fold(p.nick).includes(value));
    const pages = Math.max(1,Math.ceil(list.length/limit));
    page = Math.min(page,pages);
    const start = (page-1) * limit;
    const slice = list.slice(start,start+limit);
    $('tbody').replaceChildren(...slice.map(row));
    $('#empty').hidden = true;
    if (!model.players.length) {
      message(view === 'all' ? 'İlk puanlı maç bekleniyor' : 'Bu ay henüz puanlı maç oynanmadı',
        'Lobide puanlı bir masa aç. Maç tamamlandığında iki oyuncu da sıralamaya girer.');
    } else if (!list.length) {
      message('Oyuncu bulunamadı','İlk 100 içinde bu adla eşleşen oyuncu yok.','Aramayı temizle');
    }
    $('#summary').textContent = value && model.players.length ? list.length + ' eşleşme' :
      integer.format(model.total) + ' oyuncu' + (model.total > 100 ? ' · İlk 100 gösteriliyor' : '');
    $('#pager').hidden = pages < 2;
    $('#page').textContent = page + ' / ' + pages;
    $('#prev').disabled = page === 1;
    $('#next').disabled = page === pages;
    $('#updated').textContent = (stale ? 'Yenilenemedi · Son veri ' : 'Güncelleme ') + clock.format(new Date(model.asOf)) + ' TSİ';
  }

  function valid(p, i) {
    return p && p.rank === i + 1 && typeof p.nick === 'string' && /^[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]{3,14}$/.test(p.nick) &&
      ['wins','draws','losses','games','rating','points','avatar'].every(k => Number.isSafeInteger(p[k]) && p[k]>=0) &&
      p.avatar < colors.length && p.games > 0 && p.wins + p.draws + p.losses === p.games;
  }

  async function load() {
    pending?.abort();
    const request = new AbortController();
    pending = request;
    const timer = setTimeout(() => request.abort(),15000);
    $('#refresh').disabled = true;
    $('.sheet').setAttribute('aria-busy','true');
    if (!model) {
      $('tbody').replaceChildren();
      $('#pager').hidden = true;
      $('#updated').textContent = '';
      $('#summary').textContent = 'Sonuçlar alınıyor…';
      message('Sıralama yükleniyor…','');
    }
    try {
      const response = await fetch(endpoint+'?period='+view, {
        headers:{apikey}, credentials:'omit', cache:'no-store', redirect:'error', signal:request.signal
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (pending !== request) return;
      if (data?.period !== view || !Number.isSafeInteger(data.total) || data.total < 0 ||
          !Number.isFinite(Date.parse(data.asOf)) || !Array.isArray(data.players) ||
          data.players.length !== Math.min(100,data.total) || !data.players.every(valid)) throw Error();
      model = data;
      stale = false;
      draw();
    } catch {
      if (pending !== request) return;
      if (model) { stale = true; draw(); }
      else {
        $('#summary').textContent = 'Bağlantı kurulamadı';
        message('Sıralama alınamadı','Bağlantını kontrol edip tekrar dene.','Tekrar dene');
      }
    } finally {
      clearTimeout(timer);
      if (pending === request) {
        pending = null;
        $('#refresh').disabled = false;
        $('.sheet').setAttribute('aria-busy','false');
      }
    }
  }

  for (const button of periods) button.onclick = () => {
    if (button.dataset.view === view) return;
    view = button.dataset.view;
    for (const b of periods) b.setAttribute('aria-pressed',String(b === button));
    const month = view === 'month';
    $(month ? '#elo' : '#wins').removeAttribute('aria-sort');
    $(month ? '#wins' : '#elo').setAttribute('aria-sort','descending');
    $('#intro').textContent = month ? 'Bu ay en çok puanlı maç kazanan oyuncular. Elo sütunu güncel değeri gösterir.' :
      'Puanlı maçları tamamla, Elo puanınla ilk 100’e gir.';
    model = null;
    page = 1;
    load();
  };
  $('#query').oninput = () => { page = 1; draw(); };
  $('#again').onclick = () => {
    if (!model) return load();
    $('#query').value = '';
    $('#query').focus();
    page = 1;
    draw();
  };
  $('#refresh').onclick = load;
  function turn(by) {
    page += by;
    draw();
    if ($('#tablo').getBoundingClientRect().top < 0) $('#tablo').scrollIntoView();
  }
  $('#prev').onclick = () => turn(-1);
  $('#next').onclick = () => turn(1);
  load();
  setInterval(() => { if (!document.hidden && !pending) load(); },60000);
})();
